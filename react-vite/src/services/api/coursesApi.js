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
  curriculum: [],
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
  const { data } = await axiosClient.post(ENDPOINT, toApi(course));
  return fromApi(data);
};

// UPDATE kursus
export const updateCourse = async (id, course) => {
  const { data } = await axiosClient.put(`${ENDPOINT}/${id}`, toApi(course));
  return fromApi(data);
};

// DELETE kursus
export const deleteCourse = async (id) => {
  const { data } = await axiosClient.delete(`${ENDPOINT}/${id}`);
  return fromApi(data);
};
