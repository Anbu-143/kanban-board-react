import React from 'react';
import { TaskProvider } from './context/TaskContext';
import Toolbar from './components/Board/Toolbar';
import Board from './components/Board/Board';
import './index.css';

export default function App() {
  return (
    <TaskProvider>
      <div className="app-layout">
        <Toolbar />
        <main className="app-main">
          <Board />
        </main>
      </div>
    </TaskProvider>
  );
}
