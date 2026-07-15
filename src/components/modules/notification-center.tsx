/* eslint-disable react-hooks/set-state-in-effect -- initial API loading is intentionally triggered on mount */
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";

type Notice={_id:string;title:string;message:string;type:string;readAt?:string;createdAt:string};
const target=(type:string)=>type==="maintenance"?"/tenant/maintenance":type==="lease_expiry"?"/tenant/leases":type==="rent_reminder"||type==="overdue"?"/tenant/payments":"/tenant/settings";

export function NotificationCenter(){
  const [items,setItems]=useState<Notice[]>([]),[unread,setUnread]=useState(0),[filter,setFilter]=useState<"all"|"unread">("all"),[loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const load=useCallback(async()=>{setLoading(true);try{const response=await fetch("/api/notifications/summary?limit=50",{cache:"no-store"});const result=await response.json();if(!response.ok)throw new Error(result.message||"Notifications are temporarily unavailable.");setItems(result.data||[]);setUnread(result.meta?.unread||0);setError("")}catch{setError("Notifications are temporarily unavailable. Check your connection and try again.")}finally{setLoading(false)}},[]);
  useEffect(()=>{void load()},[load]);
  async function mark(id?:string){try{const response=await fetch("/api/notifications/summary",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(id?{id}:{all:true})});if(!response.ok)throw new Error();await load()}catch{setError("That notification could not be updated. Please try again.")}}
  const visible=useMemo(()=>filter==="unread"?items.filter(item=>!item.readAt):items,[filter,items]);
  return <>
    <section className="page-heading module-heading"><div><div className="eyebrow live-eyebrow"><i/>Live notification center</div><h1>Your notifications <span className="heading-count">{unread}</span></h1><p>Lease, payment, maintenance and account updates delivered directly to your workspace.</p></div>{unread>0&&<button type="button" className="button" onClick={()=>void mark()}><Icon name="check"/>Mark all read</button>}</section>
    {error&&<div className="workspace-alert error">{error}<button type="button" onClick={()=>void load()} aria-label="Retry loading notifications"><Icon name="arrow"/></button></div>}
    <section className="panel notification-center-panel">
      <div className="notification-filters"><button type="button" className={filter==="all"?"active":""} onClick={()=>setFilter("all")}>All <b>{items.length}</b></button><button type="button" className={filter==="unread"?"active":""} onClick={()=>setFilter("unread")}>Unread <b>{unread}</b></button></div>
      {loading?<div className="data-state"><span className="spinner dark"/>Loading notifications...</div>:visible.length?<div className="notification-center-list">{visible.map((item,index)=><article key={item._id} className={item.readAt?"":"unread"}><span className="notification-number">{String(index+1).padStart(2,"0")}</span><span className="notification-type"><Icon name={item.type==="maintenance"?"maintenance":item.type==="lease_expiry"?"document":"bell"}/></span><div><strong>{item.title}</strong><p>{item.message}</p><time>{new Date(item.createdAt).toLocaleString()}</time></div><div>{!item.readAt&&<button type="button" onClick={()=>void mark(item._id)}>Mark read</button>}<Link href={target(item.type)}>Open <Icon name="arrow"/></Link></div></article>)}</div>:<div className="data-state empty enhanced-empty"><span className="empty-illustration"><Icon name="check"/><i/><b/></span><strong>No {filter==="unread"?"unread ":""}notifications</strong><span>Your live account activity will appear here.</span></div>}
    </section>
  </>;
}
