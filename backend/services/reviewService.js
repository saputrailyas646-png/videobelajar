const { fn, col } = require("sequelize");
const { Review, Course, User } = require("../models");
// Hitung ulang rating course dari semua review user.
// Belum ada review sama sekali = tetap 5.0 (rating awal).
async function refreshCourseRating(courseId) {
  const result = await Review.findOne({
    attributes: [
      [fn("AVG", col("rating")), "average"],
      [fn("COUNT", col("id")), "total"],
    ],
    where: { courseId },
    raw: true,
  });

  const total = Number(result.total);
  const rating = total === 0 ? 5.0 : Number(Number(result.average).toFixed(1));

  await Course.update({ rating }, { where: { id: courseId } });
  return rating;
}

// User memberi bintang 1-5 (dan komentar) untuk sebuah course
async function addReview({ userId, courseId, rating, comment }) {
  const stars = Number(rating);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    return "INVALID_RATING";
  }

  const course = await Course.findByPk(courseId);
  if (!course) {
    return "COURSE_NOT_FOUND";
  }

  // satu user hanya boleh satu review per course
  const existing = await Review.findOne({ where: { userId, courseId } });
  if (existing) {
    return "ALREADY_REVIEWED";
  }

  const review = await Review.create({
    userId,
    courseId,
    rating: stars,
    comment,
  });
  const courseRating = await refreshCourseRating(courseId);
  return { review, courseRating };
}

// Ringkasan: rata-rata, jumlah user, dan persentase tiap bintang
async function getReviewSummary(courseId) {
  const rows = await Review.findAll({
    attributes: ["rating", [fn("COUNT", col("id")), "count"]],
    where: { courseId },
    group: ["rating"],
    raw: true,
  });

  const total = rows.reduce((sum, r) => sum + Number(r.count), 0);

  const stars = [5, 4, 3, 2, 1].map((star) => {
    const row = rows.find((r) => Number(r.rating) === star);
    const count = row ? Number(row.count) : 0;
    return {
      star,
      count,
      percent: total === 0 ? 0 : Math.round((count / total) * 100),
    };
  });

  const course = await Course.findByPk(courseId, { attributes: ["rating"] });

  // ambil 10 review terbaru, lalu cari nama penulisnya
  const reviewRows = await Review.findAll({
    where: { courseId },
    order: [["id", "DESC"]],
    limit: 10,
    raw: true,
  });
  const userIds = reviewRows.map((r) => r.userId);
  const users = await User.findAll({
    where: { id: userIds },
    attributes: ["id", "fullName"],
    raw: true,
  });
  const reviews = reviewRows.map((r) => {
    const user = users.find((u) => u.id === r.userId);
    return {
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      name: user ? user.fullName : "Pengguna",
    };
  });

  return {
    average: course ? Number(course.rating) : 5,
    total,
    stars,
    reviews,
  };
}

module.exports = { addReview, getReviewSummary };
