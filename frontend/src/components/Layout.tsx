import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Player } from './Player';
import { Header } from './Header';

export function Layout() {
  return (
    <div className="h-screen flex flex-col bg-black">
      <div className="flex-1 flex overflow-hidden p-2 pb-0 gap-2">
        <Sidebar />
        <main className="flex-1 bg-gradient-to-b from-[#1f1f1f] via-[#121212] to-[#121212] rounded-lg overflow-y-auto">
          <Header />
          <div className="px-6 pb-8">
            <Outlet />
          </div>
        </main>
      </div>
      <Player />
    </div>
  );
}
