export default function ShowcaseTile({ title, desc, img, variant = 'float' }){
  return (
    <div className={`tile ${variant}`}>
      <h3 style={{textAlign:'center'}}>{title}</h3>
      <div className="scene">
        {img?.endsWith('.svg')
          ? <img className="svg" src={img} alt="" />
          : <img src={img} alt="" />
        }
      </div>
      <p style={{marginTop: 150}}>{desc}</p>
    </div>
  )
}

