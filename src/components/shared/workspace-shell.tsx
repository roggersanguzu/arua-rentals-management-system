"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Brand } from "@/components/shared/brand";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { useConfirmation } from "@/components/shared/confirmation-provider";
import { Icon } from "@/components/ui/icon";
import { adminNavigation, tenantNavigation } from "@/lib/navigation";

type NotificationItem={_id:string;title:string;message:string;type:string;readAt?:string;createdAt:string};
const notificationHref=(role:"admin"|"tenant",type:string)=>type==="maintenance"?`/${role}/maintenance`:type==="lease_expiry"?`/${role}/leases`:type==="rent_reminder"||type==="overdue"?`/${role}/payments`:`/${role}/notifications`;

export function WorkspaceShell({children,role,userName}:{children:React.ReactNode;role:"admin"|"tenant";userName:string}){
  const pathname=usePathname();
  const router=useRouter();
  const confirm=useConfirmation();
  const [open,setOpen]=useState(false);
  const [notificationsOpen,setNotificationsOpen]=useState(false);
  const [commandOpen,setCommandOpen]=useState(false);
  const [commandQuery,setCommandQuery]=useState("");
  const [notifications,setNotifications]=useState<NotificationItem[]>([]);
  const [unread,setUnread]=useState(0);
  const notificationRequest=useRef<AbortController|null>(null);
  const navigation=role==="admin"?adminNavigation:tenantNavigation;

  const loadNotifications=useCallback(async()=>{
    notificationRequest.current?.abort();
    const controller=new AbortController();
    notificationRequest.current=controller;
    try{
      const response=await fetch("/api/notifications/summary?limit=8",{cache:"no-store",signal:controller.signal});
      if(!response.ok)return;
      const result=await response.json();
      if(!controller.signal.aborted){setNotifications(result.data||[]);setUnread(result.meta?.unread||0)}
    }catch(caught){
      if(caught instanceof DOMException&&caught.name==="AbortError")return;
      // Background polling may briefly fail while the server restarts or the device is offline.
      // Preserve the last successful notification state and retry on the next poll.
    }finally{
      if(notificationRequest.current===controller)notificationRequest.current=null;
    }
  },[]);

  useEffect(()=>{
    const refresh=()=>{if(document.visibilityState==="visible"&&navigator.onLine)void loadNotifications()};
    refresh();
    const timer=window.setInterval(refresh,30000);
    window.addEventListener("online",refresh);
    document.addEventListener("visibilitychange",refresh);
    return()=>{window.clearInterval(timer);window.removeEventListener("online",refresh);document.removeEventListener("visibilitychange",refresh);notificationRequest.current?.abort();notificationRequest.current=null};
  },[loadNotifications]);
  useEffect(()=>{function keydown(event:KeyboardEvent){if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="k"){event.preventDefault();setCommandOpen(true)}if(event.key==="Escape"){setCommandOpen(false);setNotificationsOpen(false)}}window.addEventListener("keydown",keydown);return()=>window.removeEventListener("keydown",keydown)},[]);

  const commands=useMemo(()=>{
    const extras=role==="admin"?[{label:"Analytics",href:"/admin/analytics",icon:"chart" as const},{label:"Audit log",href:"/admin/audit-logs",icon:"shield" as const},{label:"Documents",href:"/admin/documents",icon:"document" as const},{label:"Settings",href:"/admin/settings",icon:"settings" as const}]:[{label:"My profile",href:"/tenant/profile",icon:"users" as const}];
    return [...navigation,...extras].filter(item=>item.label.toLowerCase().includes(commandQuery.toLowerCase()));
  },[commandQuery,navigation,role]);

  async function logout(){
    if(!await confirm({title:"Sign out of this workspace?",message:"Any unsaved form information will be lost.",confirmLabel:"Sign out"}))return;
    await fetch("/api/auth",{method:"DELETE"});router.push("/login");router.refresh();
  }

  async function markRead(id?:string){
    try{
      const response=await fetch("/api/notifications/summary",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(id?{id}:{all:true})});
      if(response.ok)await loadNotifications();
    }catch{
      // Keep the popover interactive; the next online or timed refresh reconciles its state.
    }
  }

  function runCommand(href:string){setCommandOpen(false);setCommandQuery("");router.push(href)}
  function searchCurrentWorkspace(){window.dispatchEvent(new CustomEvent("workspace-search",{detail:commandQuery}));setCommandOpen(false)}

  return <div className="workspace">
    <aside className={open?"workspace-sidebar open":"workspace-sidebar"}>
      <div className="sidebar-brand"><Brand/><button type="button" className="sidebar-close" onClick={()=>setOpen(false)} aria-label="Close navigation"><Icon name="close"/></button></div>
      <div className="workspace-label">{role==="admin"?"Management workspace":"Resident portal"}</div>
      <nav className="workspace-nav" aria-label={`${role} navigation`}>
        {navigation.map(item=>{const active=pathname===item.href||(item.href!==`/${role}/dashboard`&&pathname.startsWith(`${item.href}/`));return <Link className={active?"active":""} key={item.href} href={item.href} onClick={()=>setOpen(false)}><Icon name={item.icon}/><span>{item.label}</span>{item.icon==="bell"&&<b className="nav-count">{unread}</b>}{active&&<i/>}</Link>})}
      </nav>
      <div className="sidebar-footer">
        <button type="button" className="sidebar-signout" onClick={logout}><Icon name="arrow"/>Sign out</button>
        <div className="sidebar-profile"><span>{userName.slice(0,2).toUpperCase()}</span><div><strong>{userName}</strong><small>{role==="admin"?"Administrator":"Verified tenant"}</small></div></div>
      </div>
    </aside>
    {open&&<button type="button" className="sidebar-scrim" onClick={()=>setOpen(false)} aria-label="Close navigation"/>}
    <div className="workspace-main">
      <header className="workspace-topbar">
        <button type="button" className="workspace-menu" onClick={()=>setOpen(true)} aria-label="Open navigation"><Icon name="menu"/></button>
        <button type="button" className="topbar-search" onClick={()=>setCommandOpen(true)}><Icon name="search"/><span>Search pages and actions</span><kbd>Ctrl K</kbd></button>
        <div className="topbar-actions">
          <div className="topbar-identity"><small>Signed in as</small><strong>{userName}</strong></div>
          <ThemeToggle/>
          <button type="button" className="icon-button notification-trigger" aria-label={`${unread} unread notifications`} onClick={()=>setNotificationsOpen(!notificationsOpen)}><Icon name="bell"/>{unread>0&&<b>{unread>99?"99+":unread}</b>}</button>
          <Link href={`/${role}/settings`} className="topbar-avatar" aria-label={`Open settings for ${userName}`}>{userName.slice(0,2).toUpperCase()}</Link>
          {notificationsOpen&&<section className="notification-popover">
            <header><div><span className="form-kicker">Live activity</span><h3>Notifications <b>{unread}</b></h3></div>{unread>0&&<button type="button" onClick={()=>void markRead()}>Mark all read</button>}</header>
            <div>{notifications.length?notifications.map((notification,index)=><Link key={notification._id} className={notification.readAt?"":"unread"} href={notificationHref(role,notification.type)} onClick={()=>{setNotificationsOpen(false);if(!notification.readAt)void markRead(notification._id)}}><span>{String(index+1).padStart(2,"0")}</span><div><strong>{notification.title}</strong><small>{notification.message}</small><time>{new Date(notification.createdAt).toLocaleString()}</time></div>{!notification.readAt&&<i/>}</Link>):<div className="notification-empty"><Icon name="check"/><strong>You are all caught up</strong><span>New activity will appear here automatically.</span></div>}</div>
            <Link className="notification-footer" href={`/${role}/notifications`} onClick={()=>setNotificationsOpen(false)}>Open notification center <Icon name="arrow"/></Link>
          </section>}
        </div>
      </header>
      <main className="workspace-content">{children}</main>
      <footer className="workspace-footer"><span>© {new Date().getFullYear()} Arua Rental Property Intelligence</span><span>Secure workspace. Every important action is auditable.</span></footer>
    </div>
    {commandOpen&&<div className="command-backdrop" onMouseDown={event=>{if(event.target===event.currentTarget)setCommandOpen(false)}}>
      <section className="command-palette" role="dialog" aria-modal="true" aria-label="Workspace search">
        <label><Icon name="search"/><input autoFocus value={commandQuery} onChange={event=>setCommandQuery(event.target.value)} placeholder="Where would you like to go?"/><kbd>ESC</kbd></label>
        <div><span className="command-label">Available destinations</span>{commandQuery&&<button type="button" className="command-record-search" onClick={searchCurrentWorkspace}><Icon name="search"/><span><strong>Search this workspace for “{commandQuery}”</strong><small>Filters the records on the current module</small></span><Icon name="arrow"/></button>}{commands.map(command=><button type="button" key={command.href} onClick={()=>runCommand(command.href)}><Icon name={command.icon}/><span><strong>{command.label}</strong><small>{command.href}</small></span><Icon name="arrow"/></button>)}</div>
        {!commands.length&&<p className="command-empty">No matching workspace action.</p>}
      </section>
    </div>}
  </div>;
}
