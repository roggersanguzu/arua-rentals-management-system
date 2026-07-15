"use client";

import { FormEvent, useEffect, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { useConfirmation } from "@/components/shared/confirmation-provider";

type Account={name:string;email:string;phone?:string;role:string;status:string};

export function AccountSettings(){
  const confirm=useConfirmation();
  const [account,setAccount]=useState<Account|null>(null),[message,setMessage]=useState("");
  useEffect(()=>{fetch("/api/account").then(response=>response.json()).then(result=>setAccount(result.data))},[]);
  async function save(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const formElement=event.currentTarget;
    const form=new FormData(formElement);
    const password=String(form.get("password")||"");
    if(password&&!await confirm({title:"Change your sign-in password?",message:"Your new password will take effect immediately. Store it securely before continuing.",confirmLabel:"Change password"}))return;
    const response=await fetch("/api/account",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:form.get("name"),phone:form.get("phone"),password:password||undefined})});
    const result=await response.json();setMessage(response.ok?"Account settings updated.":result.message);if(response.ok){setAccount(result.data);formElement.querySelector<HTMLInputElement>('input[name="password"]')!.value=""}
  }
  return <>
    <section className="page-heading"><div><div className="eyebrow">Personal security</div><h1>Account settings</h1><p>Update your profile and rotate your sign-in password.</p></div></section>
    {!account?<div className="panel data-state">Loading account...</div>:<form className="panel settings-form" onSubmit={save}>
      <div className="settings-profile"><span>{account.name.slice(0,2).toUpperCase()}</span><div><strong>{account.name}</strong><small>{account.email} · {account.role.replaceAll("_"," ")}</small></div><i className={`status-dot ${account.status}`}/></div>
      {message&&<div className="workspace-alert success">{message}</div>}
      <div className="resource-fields"><label><span>Full name</span><input name="name" defaultValue={account.name} required placeholder="Roggers Anguzu"/></label><label><span>Phone number</span><input name="phone" defaultValue={account.phone||""} placeholder="+256 786 553 418"/></label><label className="field-wide"><span>New password</span><input type="password" name="password" minLength={8} placeholder="Leave blank to keep current password"/></label></div>
      <div className="resource-form-actions"><button className="button"><Icon name="check"/>Save settings</button></div>
    </form>}
  </>;
}
