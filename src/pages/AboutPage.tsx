import { ArrowRight, Heart, Lightbulb, ShieldCheck, UsersRound } from 'lucide-react'
import { SiteHeader } from '../components/SiteHeader'

const values = [['Inclusion', 'Opportunity should be accessible to everyone.', UsersRound], ['Trust', 'A safe, transparent and fair platform for all.', ShieldCheck], ['Growth', 'Helping people build skills and careers.', Lightbulb], ['Community', 'We grow when our users grow together.', Heart]]
const moments = [
  ['https://www.hubzmedia.africa/wp-content/uploads/2023/02/DSC07422-1024x580.jpg', 'Kenyan youth in a digital skills centre'],
  ['https://erf.org.au/app/uploads/2020/05/MCPL9982-copy-1400x933.jpg', 'Young people in a community ICT training class in Nairobi'],
  ['https://www.mysakenya.org/images/2021/09/05/IMG_1034.jpg', 'Young people learning practical vocational skills'],
  ['https://streamlinefeed.tech/storage/v1/object/public/business-media/thumbnails/7c6bb91e-4fda-4c54-b982-1e686ddfee34/1777623783489-1ksuder02lm.jpg', 'Young Kenyan entrepreneur serving customers at a market stall'],
]

export function AboutPage() {
  return <><SiteHeader active="About" /><main className="about-page">
    <section className="about-hero"><div><span className="eyebrow">About Workify</span><h1>More Than a Marketplace.<br />We’re a <span>Movement.</span></h1><p>Workify is a skills-to-opportunity marketplace built for young people and early-career individuals. We help people turn skills into real work opportunities.</p><a className="button" href="/signup">Get Started <ArrowRight size={16} /></a></div><div className="about-hero-image"><img src="https://uonresearch.uonbi.ac.ke/sites/uonresearch.uonbi.ac.ke/files/2026-03/IMG_9858.JPG" alt="University of Nairobi students collaborating on an innovation project" /><span>Ideas become opportunities</span></div></section>
    <section className="about-moments"><div className="about-moments-copy"><span className="eyebrow plain">The work behind the opportunity</span><h2>Talent is everywhere.<br /><span>Access should be too.</span></h2><p>From a small business counter to a digital lab and a hands-on workshop, Kenyan young people are building useful skills every day.</p><div className="impact-chips"><span><b>Skills</b> made visible</span><span><b>Work</b> made possible</span><span><b>Growth</b> shared</span></div><a className="about-text-link" href="/explore-jobs">Explore opportunities <ArrowRight size={16} /></a></div><div className="about-photo-grid">{moments.map(([src, alt], index) => <figure className={`moment-${index + 1}`} key={src}><img src={src} alt={alt} />{index === 0 && <figcaption>Digital skills in action</figcaption>}{index === 3 && <figcaption>Small business, big ambition</figcaption>}</figure>)}</div></section>
    <section className="value-section"><span className="eyebrow plain">Our Values</span><h2>What Drives Us</h2><div className="value-grid">{values.map(([title, text, Icon]) => { const ValueIcon = Icon as typeof Heart; return <article key={title as string}><ValueIcon /><h3>{title as string}</h3><p>{text as string}</p></article> })}</div></section>
    <section className="about-cta"><h2>Ready to be part of the change?</h2><p>Join Workify today and help build a future where skills create opportunities for everyone.</p><a className="button" href="/signup">Get Started <ArrowRight size={16} /></a></section>
  </main></>
}
