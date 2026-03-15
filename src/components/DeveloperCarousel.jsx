export default function DeveloperCarousel({ images = [] }){
  const loop = [...images, ...images]
  return (
    <div className="carousel">
      <div className="carousel-track">
        {loop.map((src, i) => (
          <img key={i} src={src} alt={`Suzana ${i+1}`} />
        ))}
      </div>
    </div>
  )
}
