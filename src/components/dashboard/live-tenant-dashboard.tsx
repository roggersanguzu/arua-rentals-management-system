"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { StatCard } from "./stat-card";

type Item=Record<string,unknown>&{_id:string};
type Dashboard={profileMissing?:boolean;viewer:{name:string};tenant:Item;lease:Item|null;payments:Item[];requests:Item[];notifications:Item[];unreadNotifications:number;openIssues:number;expiringDocuments:number};
const nested=(record:unknown,path:string):unknown=>path.split(".").reduce<unknown>((value,key)=>value&&typeof value==="object"?(value as Record<string,unknown>)[key]:undefined,record);
const money=(amount:number)=>new Intl.NumberFormat("en-UG",{style:"currency",currency:"UGX",maximumFractionDigits:0}).format(amount);
const statusOrder=["pending","assigned","in_progress","completed"];

export function LiveTenantDashboard(){
  const [now]=useState(()=>Date.now());
  const [data,setData]=useState<Dashboard|null>(null);
  const [error,setError]=useState("");
  useEffect(()=>{fetch("/api/dashboard",{cache:"no-store"}).then(async response=>{const result=await response.json();if(!response.ok)throw new Error(result.message);setData(result.data)}).catch(caught=>setError(caught instanceof Error?caught.message:"Dashboard unavailable."))},[]);
  if(error)return <div className="workspace-alert error">{error}</div>;
  if(!data)return <div className="panel data-state">Loading your live resident dashboard...</div>;
  if(data.profileMissing)return <div className="panel onboarding-state"><Icon name="users"/><h1>Welcome, {data.viewer.name}</h1><p>Your account is ready. A property manager must connect it to a tenant profile and rental unit before tenancy data appears.</p></div>;

  const lease=data.lease;
  const rent=Number(nested(lease,"monthlyRent")||0);
  const leaseStatus=String(nested(lease,"status")||"not assigned").replaceAll("_"," ");
  const leaseEnd=lease?new Date(String(nested(lease,"endDate"))):null;
  const leaseStart=lease?new Date(String(nested(lease,"startDate"))):null;
  const daysRemaining=leaseEnd?Math.max(0,Math.ceil((leaseEnd.getTime()-now)/864e5)):0;
  const leaseDuration=leaseStart&&leaseEnd?Math.max(1,leaseEnd.getTime()-leaseStart.getTime()):1;
  const leaseElapsed=leaseStart?Math.max(0,now-leaseStart.getTime()):0;
  const leaseProgress=Math.min(100,Math.round(leaseElapsed/leaseDuration*100));
  const latestRequest=data.requests[0];
  const requestStage=latestRequest?Math.max(0,statusOrder.indexOf(String(latestRequest.status))):0;
  const openRequests=data.requests.filter(request=>request.status!=="completed").length;

  return <>
    <section className="page-heading module-heading dashboard-welcome resident-welcome">
      <div><div className="eyebrow live-eyebrow"><i/>Resident account synchronized</div><h1>Welcome home, {data.viewer.name}</h1><p>Your lease, payments, service requests and alerts stay synchronized in real time.</p></div>
      <div className="heading-actions dashboard-heading-actions"><Link className="button button-ghost" href="/tenant/notifications"><Icon name="bell"/>Notifications ({data.unreadNotifications})</Link><Link className="button module-primary-action" href="/tenant/maintenance"><Icon name="plus"/>Request maintenance</Link></div>
    </section>
    <section className="stats-grid tenant-stats">
      <StatCard label="Monthly rent" value={money(rent)} detail={lease?`${leaseStatus} lease`:`No lease saved`} icon="payment"/>
      <StatCard label="Lease remaining" value={lease?`${daysRemaining} days`:"Not assigned"} detail={leaseEnd?`Ends ${leaseEnd.toLocaleDateString()}`:"Your administrator will add it"} icon="document" tone="green"/>
      <StatCard label="Open requests" value={String(openRequests+data.openIssues)} detail={`${openRequests} maintenance, ${data.openIssues} other`} icon="maintenance" tone="amber"/>
      <StatCard label="Unread alerts" value={String(data.unreadNotifications)} detail={`${data.expiringDocuments} document alerts`} icon="bell" tone="purple"/>
    </section>
    <section className="tenant-grid">
      <article className="panel rent-card live-lease-card">
        <span className={`status-pill ${leaseStatus==="active"?"success":"warning"}`}><Icon name={leaseStatus==="active"?"check":"document"}/>{leaseStatus} lease</span>
        <div><p>Current monthly rent</p><strong>{money(rent)}</strong><span>{lease?`${String(nested(lease,"property.name")||"Property")} · Unit ${String(nested(lease,"unit.unitNumber")||"not assigned")}`:"No lease has been saved yet"}</span></div>
        <div className="rent-progress" title={`${leaseProgress}% of lease period elapsed`}><i style={{width:`${leaseProgress}%`}}/></div>
        <div className="rent-meta"><span>{data.payments.length} recent payments</span><span>{daysRemaining} days remaining</span></div>
        <Link className="button" href="/tenant/leases">Open my lease <Icon name="arrow"/></Link>
      </article>
      <article className="panel request-progress-panel">
        <div className="panel-heading"><div><h2>Maintenance progress</h2><p>Live status from property management</p></div><Link href="/tenant/maintenance">View all</Link></div>
        {latestRequest?<div className="request-card"><div className="request-title"><span className="attention-icon amber"><Icon name="maintenance"/></span><div><strong>{String(latestRequest.title)}</strong><small>{String(latestRequest.requestNumber)}</small></div><span className="status-pill warning">{String(latestRequest.status).replaceAll("_"," ")}</span></div><div className="request-timeline">{statusOrder.map((status,index)=><i key={status} className={index<requestStage?"done":index===requestStage?"active":""}/>)}{statusOrder.map(status=><span key={status}>{status.replaceAll("_"," ")}</span>)}</div><p>Your submitted request details remain protected while the administrator updates only its workflow status.</p></div>:<div className="data-state empty">No maintenance requests have been submitted.</div>}
      </article>
      <article className="panel resident-intelligence">
        <div className="panel-heading"><div><h2>Resident intelligence</h2><p>Four live account signals</p></div></div>
        <div><Link href="/tenant/leases"><Icon name="document"/><span><strong>Lease timeline</strong><small>{lease?`${daysRemaining} days remaining`:"Awaiting lease"}</small></span><b>{lease?"Live":"0"}</b></Link><Link href="/tenant/notifications"><Icon name="bell"/><span><strong>Notification center</strong><small>Unread tenancy updates</small></span><b>{data.unreadNotifications}</b></Link><Link href="/tenant/maintenance"><Icon name="maintenance"/><span><strong>Service tracker</strong><small>Open maintenance activity</small></span><b>{openRequests}</b></Link><Link href="/tenant/lost-items"><Icon name="search"/><span><strong>Issue watch</strong><small>Open reports and lost items</small></span><b>{data.openIssues}</b></Link></div>
      </article>
      <article className="panel tenant-quick"><div className="panel-heading"><div><h2>Quick actions</h2><p>Every action opens a live workspace</p></div></div><div><Link href="/tenant/receipts"><Icon name="receipt"/><span>Download receipt</span></Link><Link href="/tenant/payments"><Icon name="payment"/><span>Payment history</span></Link><Link href="/tenant/lost-items"><Icon name="search"/><span>Report lost item</span></Link><Link href="/tenant/profile"><Icon name="users"/><span>Update profile</span></Link></div></article>
    </section>
  </>;
}
