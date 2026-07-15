"use client";

import { createContext, ReactNode, useCallback, useContext, useState } from "react";
import { Icon } from "@/components/ui/icon";

type ConfirmationOptions={title:string;message:string;confirmLabel?:string;tone?:"default"|"danger"};
type PendingConfirmation=ConfirmationOptions&{resolve:(confirmed:boolean)=>void};
const ConfirmationContext=createContext<((options:ConfirmationOptions)=>Promise<boolean>)|null>(null);

export function ConfirmationProvider({children}:{children:ReactNode}){
  const [pending,setPending]=useState<PendingConfirmation|null>(null);
  const confirm=useCallback((options:ConfirmationOptions)=>new Promise<boolean>(resolve=>setPending({...options,resolve})),[]);
  function finish(confirmed:boolean){pending?.resolve(confirmed);setPending(null)}
  return <ConfirmationContext.Provider value={confirm}>
    {children}
    {pending&&<div className="confirmation-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)finish(false)}}>
      <section className="confirmation-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirmation-title">
        <span className={`confirmation-icon ${pending.tone||"default"}`}><Icon name={pending.tone==="danger"?"shield":"check"}/></span>
        <div><span className="form-kicker">Confirmation required</span><h2 id="confirmation-title">{pending.title}</h2><p>{pending.message}</p></div>
        <div className="confirmation-actions"><button type="button" className="button button-ghost" onClick={()=>finish(false)}>Go back</button><button type="button" className={`button ${pending.tone==="danger"?"button-danger":""}`} onClick={()=>finish(true)}>{pending.confirmLabel||"Confirm action"}</button></div>
      </section>
    </div>}
  </ConfirmationContext.Provider>;
}

export function useConfirmation(){const value=useContext(ConfirmationContext);if(!value)throw new Error("useConfirmation must be used inside ConfirmationProvider");return value;}
