const express = require('express');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const users = {
	penetrablepravin: { name: 'Pravin', score: 80 },
	suckingsakthi: { name: 'Sakthi', score: 90 },
};

app.use(express.static(path.join(__dirname)));

app.get('/', (req, res) => {
	res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/chat.html', (req, res) => {
	res.sendFile(path.join(__dirname, 'chat.html'));
});

io.on('connection', (socket) => {
	console.log('A user connected');

	socket.on('login', (username) => {
		socket.username = username;
		console.log(`${username} logged in`);
		socket.emit('loginSuccess', users[username]);
	});

	socket.on('joinRoom', (roomName) => {
		socket.join(roomName);
		console.log(`${socket.username} joined room: ${roomName}`);
		socket.to(roomName).emit('message', `${socket.username} has joined the room`);
	});

	socket.on('roomMessage', ({ roomName, msg }) => {
		io.to(roomName).emit('message', `${socket.username}: ${msg}`);
	});

	socket.on('playVideo', (roomName) => {
		socket.to(roomName).emit('play');
	});

	socket.on('pauseVideo', (roomName) => {
		socket.to(roomName).emit('pause');
	});

	socket.on('videoProgress', ({ roomName, time }) => {
		socket.to(roomName).emit('videoProgress', time);
	});

	socket.on('disconnect', () => {
		console.log('A user disconnected');
	});
});

server.listen(3000, () => console.log('Server running on http://localhost:3000'));
