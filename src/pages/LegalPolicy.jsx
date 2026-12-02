import { Link } from 'react-router-dom'
import data from './legal-data.json'
import '../styles/legal.css'
export default function LegalPolicy({ kind }) {
  return <main className="lm-legal-page">
    <header><p>LM RENT CAR</p><h1>{kind} Policy</h1></header>
    
    <article>{data[kind].map(([tag,text],i) => tag === 'h2' ? <h2 key={i}>{text}</h2> : <p key={i}>{text}</p>)}</article>
    <Link to={kind === 'Privacy' ? '/cookie-policy' : '/privacy-policy'}>{kind === 'Privacy' ? 'Cookie Policy' : 'Privacy Policy'}</Link>
  </main>
}
