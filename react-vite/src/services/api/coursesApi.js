import backendClient from "./backendClient";
import axiosClient from "./axiosClient";
import { IMAGES } from "../../assets/utils/courseData";

const ENDPOINT = "/courses";

// Data dari back end (MySQL) -> bentuk yang dipakai React
const formatPrice = (value) => `Rp ${Math.round(Number(value) / 1000)}K`;

const fromBackend = (item) => ({
  id: item.id,
  title: item.title,
  description: item.description,
  category: item.Category?.name ?? "",
  price: formatPrice(item.price),
  oldPrice: "",
  rating: String(Number(item.rating)),
  author: item.Tutor?.fullName ?? "",
  role: item.Tutor?.jobTitle ?? "",
  tutor: item.Tutor?.fullName ?? "",
  tutorRole: item.Tutor?.jobTitle ?? "",
  tutorDescription: "",
  image: item.imageUrl ?? IMAGES.hero,
  avatar: item.Tutor?.photoUrl ?? IMAGES.iconpp,
  curriculum: (item.Modules ?? []).map((mod) => {
    const materials = mod.Materials ?? [];
    const quizMaterial = materials.find((m) => m.type === "quiz");
    return {
      title: mod.title,
      lessons: materials
        .filter((m) => m.type !== "quiz")
        .map((m) => ({
          title: m.title,
          duration: `${m.durationMinutes} Menit`,
          videoUrl: m.content ?? "",
        })),
      quiz: quizMaterial
        ? (quizMaterial.Questions ?? []).map((q) => ({
            text: q.questionText,
            options: (q.AnswerOptions ?? []).map((o) => o.optionText),
            answer: (q.AnswerOptions ?? []).findIndex((o) => o.isCorrect),
          }))
        : undefined,
    };
  }),
});

// API -> bentuk yang dipakai aplikasi
// - id dari mockapi berupa teks ("3"), diubah jadi angka supaya kode lama (c.id === id) tetap jalan
// - gambar bawaan dipulihkan dari imageKey / avatarKey; foto upload (data URL) dipakai apa adanya
const fromApi = (item) => ({
  ...item,
  id: Number(item.id),
  image: IMAGES[item.imageKey] ?? item.image,
  avatar: IMAGES[item.avatarKey] ?? item.avatar,
});

// Aplikasi -> yang dikirim ke API
// - id dibuat oleh mockapi, jadi tidak dikirim
// - gambar bawaan cukup dikirim key-nya
const toApi = (course) => {
  const { id, ...body } = course;
  if (body.imageKey) delete body.image;
  if (body.avatarKey) delete body.avatar;
  return body;
};

// Harga dari form ("Rp 300K" atau "Rp 300.000") -> angka (300000)
const parsePrice = (text) => {
  const s = String(text).toLowerCase().replace(/rp|\s/g, "");
  if (s.endsWith("k")) return Math.round(parseFloat(s.replace(",", ".")) * 1000);
  return Number(s.replace(/[.,]/g, "")) || 0;
};

// Data dari form -> yang dikirim ke back end sendiri
// rating tidak dikirim: nilainya dari review user
const toBackend = (course) => ({
  title: course.title,
  description: course.description,
  price: parsePrice(course.price),
  categoryName: course.category,
  tutorName: course.author,
  tutorRole: course.role,
});

// GET semua kursus (dari back end sendiri / MySQL)
export const getCourses = async () => {
  const { data } = await backendClient.get("/course");
  return data.map(fromBackend);
};

// GET satu kursus
export const getCourseById = async (id) => {
  const { data } = await axiosClient.get(`${ENDPOINT}/${id}`);
  return fromApi(data);
};

// ADD kursus baru
export const addCourse = async (course) => {
  const { data } = await backendClient.post("/course", toBackend(course));
  return fromBackend(data);
};

// UPDATE kursus
export const updateCourse = async (id, course) => {
  const { data } = await backendClient.patch(
    `/course/${id}`,
    toBackend(course),
  );
  return fromBackend(data);
};

// DELETE kursus
export const deleteCourse = async (id) => {
  await backendClient.delete(`/course/${id}`);
  return id;
};

// SIMPAN kurikulum (modul, video, quiz) satu kursus ke back end
// curriculum = hasil dari MateriEditor:
//   [{ title, lessons: [{ title, duration, videoUrl }], quiz: [{ text, options, answer }] }]
export const saveCurriculum = async (id, curriculum) => {
  const modules = curriculum.map((mod) => {
    // tiap lesson menjadi materi bertipe video
    const materials = mod.lessons.map((l) => ({
      title: l.title,
      type: "video",
      content: l.videoUrl || "",
      durationMinutes: parseInt(l.duration, 10) || 0,
    }));

    // kalau modul punya soal, semuanya dibungkus jadi satu materi bertipe quiz
    if (mod.quiz && mod.quiz.length > 0) {
      materials.push({
        title: `Quiz: ${mod.title}`,
        type: "quiz",
        questions: mod.quiz.map((q) => ({
          text: q.text,
          // answer = nomor pilihan yang benar (mulai dari 0)
          options: q.options.map((text, i) => ({
            text,
            isCorrect: i === q.answer,
          })),
        })),
      });
    }

    return { title: mod.title, materials };
  });

  const { data } = await backendClient.put(`/course/${id}/curriculum`, {
    modules,
  });
  return fromBackend(data);
};