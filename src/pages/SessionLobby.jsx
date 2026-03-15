import { useNavigate, useParams } from 'react-router-dom'
import { db } from '../store/localDb'
import { useMemo } from 'react'

export default function SessionLobby(){
  const { id } = useParams()
  const navigate = useNavigate()
  const session  = useMemo(()=> db.get('sessions', id), [id])

  if(!session) return <div className="container section"><div className="card">Sessão não encontrada.</div></div>

  const link = `${location.origin}/sessao/${id}/lobby`

  const start = ()=>{
    db.update('sessions', id, { status:'voting' })
    navigate(`/sessao/${id}`)
  }

  return (
    <div className="container section">
      <h2>Lobby — {session.title}</h2>
      <div className="card">
        <p>Compartilhe o link com o time:</p>
        <code style={{display:'block', padding:'10px 12px', background:'rgba(31,22,49,.06)', borderRadius:12}}>{link}</code>
        <div style={{marginTop:12, display:'flex', gap:10}}>
          <button className="btn btn-primary" onClick={()=>navigator.clipboard.writeText(link)}>Copiar link</button>
          <button className="btn btn-outline" onClick={start}>Iniciar votação</button>
        </div>
      </div>
    </div>
  )
}
