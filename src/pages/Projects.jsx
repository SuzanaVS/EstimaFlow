import { useState } from 'react'
import { db } from '../store/localDb'

export default function Projects(){
  const [list, setList] = useState(()=>db.all('projects'))
  const [form, setForm] = useState({ name:'', description:'' })
  const [editing, setEditing] = useState(null)

  const onSubmit = (e) => {
    e.preventDefault()
    if(!form.name.trim()) return
    if(editing){ setList(db.update('projects', editing, form)) }
    else       { setList(db.add('projects', form)) }
    setForm({ name:'', description:'' }); setEditing(null)
  }

  const onEdit = (p)=>{ setForm({ name:p.name, description:p.description }); setEditing(p.id) }
  const onDel  = (id)=> setList(db.remove('projects', id))

  return (
    <div className="container section">
      <h2>Projetos</h2>
      <form onSubmit={onSubmit} className="card" style={{textAlign:'left'}}>
        <div className="field">
          <label className="label">Nome</label>
          <input className="input" value={form.name} onChange={e=>setForm({...form, name:e.target.value})}/>
        </div>
        <div className="field">
          <label className="label">Descrição</label>
          <textarea className="input" rows="3" value={form.description} onChange={e=>setForm({...form, description:e.target.value})}/>
        </div>
        <div style={{display:'flex', gap:10}}>
          <button className="btn btn-primary">{editing?'Salvar':'Adicionar'}</button>
          {editing && <button type="button" className="btn btn-ghost" onClick={()=>{setEditing(null);setForm({name:'',description:''})}}>Cancelar</button>}
        </div>
      </form>

      <div className="cards" style={{marginTop:20}}>
        {list.map(p=>(
          <div className="card" key={p.id} style={{textAlign:'left'}}>
            <h3>{p.name}</h3>
            <p>{p.description || '—'}</p>
            <div style={{display:'flex', gap:10}}>
              <button className="btn btn-outline" onClick={()=>onEdit(p)}>Editar</button>
              <button className="btn btn-ghost" onClick={()=>onDel(p.id)}>Excluir</button>
            </div>
          </div>
        ))}
        {list.length===0 && <div className="card">Nenhum projeto ainda.</div>}
      </div>
    </div>
  )
}
