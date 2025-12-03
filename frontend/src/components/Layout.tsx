import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Player } from './Player';
import { Header } from './Header';

export function Layout() {
  return (
    <div className="h-screen flex flex-col bg-[var(--bg-base)] transition-colors duration-300">
      <div className="flex-1 flex overflow-hidden p-2 pb-0 gap-2">
        <Sidebar />
        <main className="flex-1 rounded-lg overflow-y-auto transition-colors duration-300 bg-gradient-to-b from-[var(--bg-gradient-start)] via-[var(--bg-gradient-end)] to-[var(--bg-gradient-end)]">
          <Header />
          <div className="main-container px-6 pb-8">
            <Outlet />
          </div>
        </main>
      </div>
      <Player />
    </div>
  );
}
