// src/attendance/attendance.gateway.ts
import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import Redis from 'ioredis';

@WebSocketGateway({ cors: { origin: '*' } }) // Boleh diakses dari mana aja (CORS)
export class AttendanceGateway implements OnGatewayConnection, OnGatewayDisconnect {
  
  @WebSocketServer()
  server: Server;

  // Koneksi ke Redis Docker kita
  private redis = new Redis({
    host: 'localhost',
    port: 6379,
  });

  // Timer biar interval gak jalan dobel
  private activeIntervals = new Map<string, NodeJS.Timeout>();

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    // Kalau dosen/layar disconnect, matikan timer biar server gak capek
    this.stopQrGeneration(client.id);
  }

  // --- 1. Dosen/Admin Request Mulai Sesi Absen ---
  @SubscribeMessage('start_session')
  async handleStartSession(client: Socket, payload: { classId: string; scheduleId: string }) {
    console.log(`Starting QR for Class: ${payload.classId}`);
    
    // Join room khusus kelas itu biar gak kecampur kelas lain
    client.join(payload.classId);

    // Stop timer lama kalau ada (biar gak numpuk)
    this.stopQrGeneration(client.id);

    // Mulai Interval 5 Detik
    const interval = setInterval(async () => {
      // 1. Generate Token Random
      const qrToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      
      // 2. Simpan ke Redis (Expire 10 detik buat toleransi delay jaringan)
      // Format Key: "qr:TOKEN" -> Value: "scheduleId"
      await this.redis.set(`qr:${qrToken}`, payload.scheduleId, 'EX', 10);
      
      // 3. Kirim Token ke Browser Dosen (di Room kelas)
      this.server.to(payload.classId).emit('new_qr', {
        token: qrToken,
        generatedAt: new Date().toISOString(),
      });

      console.log(`Broadcast QR: ${qrToken} to Room ${payload.classId}`);

    }, 5000); // 5000ms = 5 detik

    this.activeIntervals.set(client.id, interval);
  }

  // Helper buat stop timer
  stopQrGeneration(clientId: string) {
    if (this.activeIntervals.has(clientId)) {
      clearInterval(this.activeIntervals.get(clientId));
      this.activeIntervals.delete(clientId);
    }
  }
}