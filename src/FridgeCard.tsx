import { useText } from './i18n'

export function FridgeCard() {
  const { u } = useText()
  return (
    <section className="fridge" aria-labelledby="fridge">
      <div className="card">
        <h2 id="fridge">{u.cardH}</h2>
        <ol>
          <li>{u.card1}</li>
          <li>{u.card2}</li>
          <li>{u.card3}</li>
        </ol>
        <p className="line">{u.cardWord}</p>
        <p className="line"><span>{u.cardCall}</span> <span className="blank" /></p>
      </div>
      <div className="fridge-side">
        <h2>{u.putIt}</h2>
        <p>{u.putItP}</p>
        <button className="button quiet" onClick={() => print()}>{u.print}</button>
      </div>
    </section>
  )
}
