import { PrismaClient, DayOfWeek, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Memulai Seeding...');

  // 1. Reset Database (Hapus data lama biar bersih)
  await prisma.attendance.deleteMany();
  await prisma.schedule.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.teacherProfile.deleteMany();
  await prisma.class.deleteMany();
  await prisma.major.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Database dibersihkan.');

  // 2. Bikin Password Hash (Password: 123456)
  const password = await bcrypt.hash('123456', 10);

  // 3. Bikin Jurusan & Kelas
  const major = await prisma.major.create({
    data: { name: 'Rekayasa Perangkat Lunak', code: 'RPL' },
  });

  const kelas = await prisma.class.create({
    data: { name: 'XII RPL 1', grade: 12, majorId: major.id },
  });

  // 4. Bikin User GURU (Pak Budi)
  const teacherUser = await prisma.user.create({
    data: {
      email: 'guru@sekolah.id',
      password,
      name: 'Budi Santoso',
      role: Role.TEACHER,
      code: '19850101', // NIP
    },
  });

  const teacherProfile = await prisma.teacherProfile.create({
    data: { userId: teacherUser.id },
  });

  // 5. Bikin User SISWA (Hanif)
  const studentUser = await prisma.user.create({
    data: {
      email: 'siswa@sekolah.id',
      password,
      name: 'Hanif Fathur',
      role: Role.STUDENT,
      code: '00567890', // NISN
    },
  });

  await prisma.studentProfile.create({
    data: {
      userId: studentUser.id,
      classId: kelas.id,
    },
  });

  // 6. Bikin Mata Pelajaran
  const subjectWeb = await prisma.subject.create({ data: { name: 'Pemrograman Web', code: 'PW-12' } });
  const subjectBasdat = await prisma.subject.create({ data: { name: 'Basis Data', code: 'BD-11' } });

  // 7. Bikin Jadwal (OTOMATIS HARI INI)
  // Kita cari tahu hari ini hari apa dalam bahasa Prisma
  const todayIndex = new Date().getDay(); // 0=Minggu, 1=Senin...
  const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  const todayEnum = days[todayIndex] as DayOfWeek;

  console.log(`📅 Membuat jadwal untuk hari: ${todayEnum}`);

  // Jadwal 1: Sedang Berlangsung (Web)
  await prisma.schedule.create({
    data: {
      dayOfWeek: todayEnum,
      startTime: '07:00',
      endTime: '12:00', // Dibuat panjang biar pas dites statusnya "Aktif"
      subjectId: subjectWeb.id,
      classId: kelas.id,
      teacherId: teacherProfile.id,
    },
  });

  // Jadwal 2: Nanti Siang (Basis Data)
  await prisma.schedule.create({
    data: {
      dayOfWeek: todayEnum,
      startTime: '13:00',
      endTime: '15:00',
      subjectId: subjectBasdat.id,
      classId: kelas.id,
      teacherId: teacherProfile.id,
    },
  });

  console.log('✅ Seeding Selesai! Akun Test:');
  console.log('   👨‍🏫 Guru:  guru@sekolah.id / 123456');
  console.log('   👨‍🎓 Siswa: siswa@sekolah.id / 123456');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });