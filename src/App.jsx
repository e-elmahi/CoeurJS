import HeartCanvas from './components/HeartCanvas.jsx';
import CodePanel from './components/CodePanel.jsx';

export default function App() {
  return (
    <div className="app">
      <main className="stage">
        <HeartCanvas />
      </main>
      <CodePanel />
    </div>
  );
}
