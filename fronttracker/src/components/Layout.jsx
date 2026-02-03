import Sidebar from './Sidebar'
import Header from './Header'

export default function Layout({ user, children, notifications = [] }) {
  return (
    <div className="flex min-h-screen bg-eco-bg dark:bg-eco-bg-dark">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-64">
        <Header user={user} notifications={notifications} />
        <main className="flex-1 pt-28 px-8 pb-8">{children}</main>
      </div>
    </div>
  )
} 