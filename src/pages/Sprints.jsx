import { useMemo, useState } from 'react'
import { db } from '../store/localDb'

export default function Sprints(){
  const projects = db.all('projects')
  const [list, setList] = useState(()=>db.all('sprints'))
  const [form, setForm] = useState({ projectId:'', name:'', goal:'' })
  const [editing, setEditing] = useState(null)

  const projsById = useMemo(()=>Object.fromEntries(projects.map(p=>[p.id,p])), [projects])

  const onSubmit = (e)=>{ e.preventDefault()
    if(!form.name.trim() || !form.projectId) return
    if(editing){ setList(db.update('sprints', editing, form)) }
    else       { setList(db.add('sprints', form)) }
    setForm({ projectId:'', name:'', goal:'' }); setEditing(null)
  }

  return (
    <div className="container section">
      <h2>Sprints</h2>

      <form onSubmit={onSubmit} className="card" style={{textAlign:'left'}}>
        <div className="field">
          <label className="label">Projeto</label>
          <select className="input" value={form.projectId} onChange={e=>setForm({...form, projectId:e.target.value})}>
            <option value="">Selecione…</option>
            {projects.map(p=> <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div className="field">
          <label className="label">Nome da sprint</label>
          <input className="input" value={form.name} onChange={e=>setForm({...form, name:e.target.value})}/>
        </div>
        <div className="field">
          <label className="label">Objetivo</label>
          <textarea className="input" rows="3" value={form.goal} onChange={e=>setForm({...form, goal:e.target.value})}/>
        </div>
        <div style={{display:'flex', gap:10}}>
          <button className="btn btn-primary">{editing?'Salvar':'Adicionar'}</button>
          {editing && <button type="button" className="btn btn-ghost" onClick={()=>{setEditing(null);setForm({projectId:'',name:'',goal:''})}}>Cancelar</button>}
        </div>
      </form>

      <div className="cards" style={{marginTop:20}}>
        {list.map(s=>(
          <div className="card" key={s.id} style={{textAlign:'left'}}>
            <h3>{s.name}</h3>
            <p><b>Projeto:</b> {projsById[s.projectId]?.name || '—'} </p>
            <p>{s.goal || '—'}</p>
            <div style={{display:'flex', gap:10}}>
              <button className="btn btn-outline" onClick={()=>{setEditing(s.id); setForm({projectId:s.projectId,name:s.name,goal:s.goal})}}>Editar</button>
              <button className="btn btn-ghost" onClick={()=>setList(db.remove('sprints', s.id))}>Excluir</button>
            </div>
          </div>
        ))}
        {list.length===0 && <div className="card">Nenhuma sprint ainda.</div>}
      </div>
    </div>
  )
}
