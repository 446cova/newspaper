/* Редактируй этот файл, чтобы поменять опрос.
   type: "single" — один ответ; type: "multiple" — несколько ответов.
   Для общих результатов настрой Supabase по инструкции в README.md. */
window.POLL_CONFIG = {
  id: "school-fun-2026",
  title: "Опрос читателей",
  question: "Какое мероприятие ты хотел(а) бы увидеть в школе?",
  type: "single",
  options: [
    { id: "movie", text: "День кино и настольных игр" },
    { id: "fair", text: "Большая школьная ярмарка" },
    { id: "music", text: "Музыкальный фестиваль" },
    { id: "sports", text: "Спортивный турнир между классами" },
    { id: "other", text: "Творческий конкурс" }
  ],
  // Project URL Supabase. Публичный ключ добавим отдельно.
  supabaseUrl: "https://nqpifcndtsglrenfukak.supabase.co",
  supabaseAnonKey: "sb_publishable_sbaysQBo7d5WAB2W8bEZOg_195m01Sp"
};