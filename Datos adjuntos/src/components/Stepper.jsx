import Icon from './Icon.jsx'

export default function Stepper({ value, onMinus, onPlus, label = '' }) {
  return (
    <div className="step">
      <button className="sb" onClick={onMinus} aria-label={`Quitar uno${label}`}><Icon name="minus" /></button>
      <span className="sn">{value}</span>
      <button className="sb" onClick={onPlus} aria-label={`Agregar uno${label}`}><Icon name="plus" /></button>
    </div>
  )
}
