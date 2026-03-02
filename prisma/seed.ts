import { PrismaClient, Role, DayOfWeek } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Memulai Seeding Database Lengkap...');

  // -------------------------------------------------------
  // 1. BERSIH-BERSIH DATABASE (Hapus data lama)
  // -------------------------------------------------------
  await prisma.attendance.deleteMany();
  await prisma.schedule.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.teacherProfile.deleteMany();
  await prisma.class.deleteMany();
  await prisma.major.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.user.deleteMany();
  
  console.log('🧹 Database lama berhasil dibersihkan.');

  // Password default untuk SEMUA akun: 123456
  const password = await bcrypt.hash('123456', 10);

  // -------------------------------------------------------
  // 2. DATA MASTER (Jurusan, Kelas, Mapel)
  // -------------------------------------------------------
  const major = await prisma.major.create({
    data: { name: 'Rekayasa Perangkat Lunak', code: 'RPL' },
  });

  const kelas = await prisma.class.create({
    data: { name: 'XII RPL 1', grade: 12, majorId: major.id },
  });

  // Bikin 5 Mata Pelajaran
  const subWeb = await prisma.subject.create({ data: { name: 'Pemrograman Web', code: 'WEB-12' } });
  const subBasdat = await prisma.subject.create({ data: { name: 'Basis Data', code: 'BD-11' } });
  const subMath = await prisma.subject.create({ data: { name: 'Matematika', code: 'MTK-12' } });
  const subInggris = await prisma.subject.create({ data: { name: 'Bahasa Inggris', code: 'ING-12' } });
  const subPai = await prisma.subject.create({ data: { name: 'Pendidikan Agama', code: 'PAI-12' } });

  // -------------------------------------------------------
  // 3. CREATE USERS (1 Admin, 3 Guru, 3 Siswa)
  // -------------------------------------------------------

  // --- A. ADMIN ---
  await prisma.user.create({
    data: {
      email: 'admin@sekolah.id', password, name: 'Super Admin', role: Role.ADMIN, code: 'ADM001',
    },
  });

  // --- B. 3 GURU ---
  // Guru 1: Pak Budi (Spesialis Coding)
  const guru1 = await prisma.user.create({
    data: { email: 'budi@sekolah.id', password, name: 'Budi Santoso, S.Kom', role: Role.TEACHER, code: 'GURU01' },
  });
  const profileGuru1 = await prisma.teacherProfile.create({ data: { userId: guru1.id } });

  // Guru 2: Bu Siti (Spesialis Umum)
  const guru2 = await prisma.user.create({
    data: { email: 'siti@sekolah.id', password, name: 'Siti Aminah, S.Pd', role: Role.TEACHER, code: 'GURU02' },
  });
  const profileGuru2 = await prisma.teacherProfile.create({ data: { userId: guru2.id } });

  // Guru 3: Pak Asep (Spesialis Agama & Database)
  const guru3 = await prisma.user.create({
    data: { email: 'asep@sekolah.id', password, name: 'Asep Hidayat, M.Kom', role: Role.TEACHER, code: 'GURU03' },
  });
  const profileGuru3 = await prisma.teacherProfile.create({ data: { userId: guru3.id } });

  // --- C. 3 SISWA ---
  const studentsData = [
    { name: 'Hanif Fathur', email: 'hanif@sekolah.id', code: '1001' },
    { name: 'Reza Rahadian', email: 'reza@sekolah.id', code: '1002' },
    { name: 'Dian Sastro', email: 'dian@sekolah.id', code: '1003' },
  ];

  for (const s of studentsData) {
    const studentUser = await prisma.user.create({
      data: { email: s.email, password, name: s.name, role: Role.STUDENT, code: s.code },
    });
    await prisma.studentProfile.create({
      data: { userId: studentUser.id, classId: kelas.id },
    });
  }

  // -------------------------------------------------------
  // 4. JADWAL PELAJARAN (FULL 1 MINGGU)
  // -------------------------------------------------------
  // Format: Hari, Jam Mulai, Jam Selesai, Mapel, Guru
  
  const schedules = [
    // SENIN
    { day: DayOfWeek.MONDAY, start: '07:00', end: '09:00', sub: subMath.id, teacher: profileGuru2.id }, // Bu Siti
    { day: DayOfWeek.MONDAY, start: '09:30', end: '12:00', sub: subWeb.id, teacher: profileGuru1.id }, // Pak Budi

    // SELASA
    { day: DayOfWeek.TUESDAY, start: '07:00', end: '10:00', sub: subBasdat.id, teacher: profileGuru3.id }, // Pak Asep
    { day: DayOfWeek.TUESDAY, start: '10:30', end: '12:00', sub: subInggris.id, teacher: profileGuru2.id }, // Bu Siti

    // RABU
    { day: DayOfWeek.WEDNESDAY, start: '08:00', end: '11:00', sub: subWeb.id, teacher: profileGuru1.id }, // Pak Budi Lagi

    // KAMIS
    { day: DayOfWeek.THURSDAY, start: '07:00', end: '09:00', sub: subPai.id, teacher: profileGuru3.id }, // Pak Asep

    // JUMAT (Dibuat panjang biar bisa dites hari ini/kapanpun)
    { day: DayOfWeek.FRIDAY, start: '07:00', end: '11:00', sub: subWeb.id, teacher: profileGuru1.id }, 
    { day: DayOfWeek.FRIDAY, start: '13:00', end: '15:00', sub: subBasdat.id, teacher: profileGuru3.id }, 

    // SABTU (Ekskul / Tambahan)
    { day: DayOfWeek.SATURDAY, start: '08:00', end: '10:00', sub: subInggris.id, teacher: profileGuru2.id },
  ];

  console.log('📅 Membuat Jadwal Pelajaran...');

  for (const sch of schedules) {
    await prisma.schedule.create({
      data: {
        dayOfWeek: sch.day,
        startTime: sch.start,
        endTime: sch.end,
        subjectId: sch.sub,
        classId: kelas.id,
        teacherId: sch.teacher,
      },
    });
  }

  console.log('------------------------------------------------');
  console.log('✅ SEEDING BERHASIL! DATA SIAP DIGUNAKAN.');
  console.log('------------------------------------------------');
  console.log('🔐 Password untuk semua akun: 123456');
  console.log('');
  console.log('👨‍💻 ADMIN:   admin@sekolah.id');
  console.log('');
  console.log('👨‍🏫 GURU 1:  budi@sekolah.id  (Mapel: Web)');
  console.log('👨‍🏫 GURU 2:  siti@sekolah.id  (Mapel: MTK/Inggris)');
  console.log('👨‍🏫 GURU 3:  asep@sekolah.id  (Mapel: Basdat/Agama)');
  console.log('');
  console.log('👨‍🎓 SISWA 1: hanif@sekolah.id');
  console.log('👨‍🎓 SISWA 2: reza@sekolah.id');
  console.log('👨‍🎓 SISWA 3: dian@sekolah.id');
  console.log('------------------------------------------------');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });