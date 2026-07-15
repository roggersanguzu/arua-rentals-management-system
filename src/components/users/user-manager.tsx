/* eslint-disable react-hooks/set-state-in-effect -- initial API loading is intentionally triggered on mount */
"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { useConfirmation } from "@/components/shared/confirmation-provider";

type ManagedUser={
  _id:string;
  name:string;
  email:string;
  phone?:string;
  role:"super_admin"|"admin"|"property_manager"|"tenant";
  status:"invited"|"active"|"suspended";
  createdAt:string;
};

const roleLabel=(role:string)=>role.replaceAll("_"," ").replace(/\b\w/g,c=>c.toUpperCase());

export function UserManager(){
  const confirm=useConfirmation();
  const [users,setUsers]=useState<ManagedUser[]>([]);
  const [query,setQuery]=useState("");
  const [showForm,setShowForm]=useState(false);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [currentRole,setCurrentRole]=useState("");
  const [printGeneratedAt,setPrintGeneratedAt]=useState("");

  const load=useCallback(async()=>{
    setLoading(true);
    const [response,accountResponse]=await Promise.all([fetch("/api/users?limit=100",{cache:"no-store"}),fetch("/api/account",{cache:"no-store"})]);
    const [result,account]=await Promise.all([response.json(),accountResponse.json()]);
    if(response.ok){setUsers(result.data);setError("")}else setError(result.message);
    if(accountResponse.ok)setCurrentRole(account.data.role);
    setLoading(false);
  },[]);

  useEffect(()=>{void load()},[load]);
  useEffect(()=>{const search=(event:Event)=>setQuery(String((event as CustomEvent).detail||""));window.addEventListener("workspace-search",search);return()=>window.removeEventListener("workspace-search",search)},[]);

  async function toggle(user:ManagedUser){
    const next=user.status==="active"?"suspended":"active";
    if(!await confirm({title:`${next==="suspended"?"Suspend":"Reactivate"} ${user.name}?`,message:next==="suspended"?"This user will immediately lose access to the workspace until an administrator reactivates the account.":"This user will regain access based on their assigned role.",confirmLabel:next==="suspended"?"Suspend account":"Reactivate account",tone:next==="suspended"?"danger":"default"}))return;
    const response=await fetch(`/api/users/${user._id}`,{
      method:"PATCH",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({status:next}),
    });
    const result=await response.json();
    if(!response.ok){setError(result.message);return}
    setNotice(`${user.name} is now ${next}.`);
    await load();
  }

  async function addUser(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const formElement=event.currentTarget;
    const data=new FormData(formElement);
    if(!await confirm({title:"Create this user account?",message:`A ${String(data.get("role")||"tenant").replaceAll("_"," ")} account will be created for ${String(data.get("name")||"this person")} with access controlled by the selected role.`,confirmLabel:"Create account"}))return;
    const response=await fetch("/api/users",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify(Object.fromEntries(data)),
    });
    const result=await response.json();
    if(!response.ok){setError(result.message);return}
    formElement.reset();
    setNotice("User account created successfully.");
    setShowForm(false);
    await load();
  }

  const filtered=useMemo(
    ()=>users.filter(user=>`${user.name} ${user.email} ${user.role}`.toLowerCase().includes(query.toLowerCase())),
    [users,query],
  );
  const dailyUsers=filtered.filter(user=>new Date(user.createdAt).toDateString()===new Date().toDateString());
  function printDailyReport(){setPrintGeneratedAt(new Date().toISOString());window.setTimeout(()=>window.print(),0)}

  return <>
    <section className="page-heading">
      <div><div className="eyebrow">Role-based access control</div><h1>User management</h1><p>Create accounts, assign appropriate roles and immediately enforce suspensions.</p></div>
      <div className="heading-actions"><button type="button" className="button button-ghost" onClick={printDailyReport}><Icon name="receipt"/>Print daily report</button><button className="button" onClick={()=>setShowForm(!showForm)}><Icon name={showForm?"close":"plus"}/>{showForm?"Cancel":"Add user"}</button></div>
    </section>
    {(error||notice)&&<div className={`workspace-alert ${error?"error":"success"}`}>{error||notice}<button onClick={()=>{setError("");setNotice("")}}><Icon name="close"/></button></div>}
    <section className="module-summary">
      <article><span>Total users</span><strong>{users.length}</strong><small>Persisted accounts</small></article>
      <article><span>Active accounts</span><strong>{users.filter(user=>user.status==="active").length}</strong><small>Can access workspace</small></article>
      <article><span>Suspended</span><strong>{users.filter(user=>user.status==="suspended").length}</strong><small>Access blocked at login</small></article>
    </section>
    {showForm&&<form className="panel add-user-form" onSubmit={addUser}>
      <div>
        <label>Full name<input name="name" required placeholder="Roggers Anguzu"/></label>
        <label>Email address<input name="email" type="email" required placeholder="rental@managment.com"/></label>
        <label>Phone<input name="phone" placeholder="+256 786 553 418"/></label>
        <label>Role<select name="role" defaultValue="tenant"><option value="tenant">Tenant</option>{currentRole==="super_admin"&&<><option value="property_manager">Property manager</option><option value="admin">Administrator</option></>}</select></label>
        <label>Temporary password<input name="password" type="password" minLength={8} required placeholder="At least 8 characters"/></label>
        <button className="button">Create account</button>
      </div>
      <p><Icon name="shield"/>Passwords are hashed with bcrypt before they are stored. Tenant profiles and unit assignments are completed in the Tenants module.</p>
    </form>}
    <section className="panel data-panel">
      <div className="data-toolbar"><label><Icon name="search"/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search by name, email or role"/></label><span className="record-count">{filtered.length} user accounts</span></div>
      {loading?<div className="data-state">Loading users...</div>:<div className="user-list">
        <div className="user-row user-head"><span>User</span><span>Role</span><span>Status</span><span>Joined</span><span>Controls</span></div>
        {filtered.map(user=><div className="user-row" key={user._id}>
          <span><i className="user-avatar">{user.name.split(" ").map(part=>part[0]).slice(0,2).join("")}</i><span><b>{user.name}</b><small>{user.email}</small></span></span>
          <span>{roleLabel(user.role)}</span>
          <span><i className={`status-dot ${user.status}`}/>{roleLabel(user.status)}</span>
          <span>{new Date(user.createdAt).toLocaleDateString("en-UG",{timeZone:"Africa/Kampala"})}</span>
          <span><button disabled={user.role==="super_admin"||(currentRole!=="super_admin"&&user.role!=="tenant")} className={user.status==="active"?"suspend-button":"activate-button"} onClick={()=>toggle(user)}>{user.status==="active"?"Suspend":"Reactivate"}</button></span>
        </div>)}
      </div>}
    </section>
    <section className="print-module-report" aria-hidden="true"><header><span>Arua Rental Property Intelligence</span><h1>User management daily activity</h1><p>Generated {printGeneratedAt?new Date(printGeneratedAt).toLocaleString("en-UG",{timeZone:"Africa/Kampala"}):"when printed"} · {dailyUsers.length} account{dailyUsers.length===1?"":"s"} created today</p></header><table><thead><tr><th>#</th><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th></tr></thead><tbody>{dailyUsers.map((user,index)=><tr key={user._id}><td>{index+1}</td><td>{user.name}</td><td>{user.email}</td><td>{roleLabel(user.role)}</td><td>{roleLabel(user.status)}</td><td>{new Date(user.createdAt).toLocaleString("en-UG",{timeZone:"Africa/Kampala"})}</td></tr>)}</tbody></table><footer>Prepared from the authorized management workspace.</footer></section>
  </>;
}
