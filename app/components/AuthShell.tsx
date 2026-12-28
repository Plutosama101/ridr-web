import CityPhoto from './CityPhoto'

// Desktop: the landing page's skyline on the left, the form on the right. Phone: just the form.
export default function AuthShell({children}:{children:React.ReactNode}){
  return <div className="auth">
    <aside className="auth-brand"><p>We dey come.</p><CityPhoto/></aside>
    <main className="auth-main"><div className="auth-inner">{children}</div></main>
  </div>
}
