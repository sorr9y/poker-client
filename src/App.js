import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';

// 从环境变量获取后端 URL，如果没有则默认为 localhost:3001
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:3001';

// 创建 socket 连接（放在组件外部，避免重复创建）
const socket = io(BACKEND_URL, {
  transports: ['websocket', 'polling'], // 确保兼容性
  autoConnect: true, // 自动连接
});

function App() {
  const [roomId, setRoomId] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [players, setPlayers] = useState([]);
  const [gameState, setGameState] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    // 监听服务器事件
    socket.on('roomCreated', ({ roomId, players }) => {
      setRoomId(roomId);
      setPlayers(players);
      setError('');
    });

    socket.on('playersUpdate', (updatedPlayers) => {
      setPlayers(updatedPlayers);
    });

    socket.on('gameState', (state) => {
      setGameState(state);
    });

    socket.on('error', (msg) => {
      setError(msg);
    });

    // 组件卸载时取消监听
    return () => {
      socket.off('roomCreated');
      socket.off('playersUpdate');
      socket.off('gameState');
      socket.off('error');
    };
  }, []);

  const createRoom = () => {
    if (!playerName.trim()) return alert('请输入名字');
    socket.emit('createRoom', { playerName });
  };

  const joinRoom = () => {
    if (!playerName.trim() || !roomId.trim()) return alert('请输入名字和房间号');
    socket.emit('joinRoom', { roomId, playerName });
  };

  const startGame = () => {
    socket.emit('startGame', roomId);
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>德州扑克朋友局</h1>
      {!roomId ? (
        <div>
          <div>
            <input
              type="text"
              placeholder="你的名字"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
            />
            <button onClick={createRoom}>创建房间</button>
          </div>
          <div style={{ marginTop: '20px' }}>
            <input
              type="text"
              placeholder="房间号"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
            />
            <button onClick={joinRoom}>加入房间</button>
          </div>
        </div>
      ) : (
        <div>
          <h2>房间号: {roomId}</h2>
          <h3>玩家列表:</h3>
          <ul>
            {players.map((p) => (
              <li key={p.id}>
                {p.name} - {p.chips} 筹码
              </li>
            ))}
          </ul>
          <button onClick={startGame}>开始游戏</button>
          {gameState && <pre>{JSON.stringify(gameState, null, 2)}</pre>}
        </div>
      )}
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}

export default App;
