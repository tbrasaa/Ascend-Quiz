import { supabase, isSupabaseConfigured } from "./supabase.js";

const requireClient = () => {
  if (!isSupabaseConfigured || !supabase) throw new Error("Supabase belum dikonfigurasi. Periksa file .env.local.");
  return supabase;
};

const unwrap = ({ data, error }) => {
  if (error) throw new Error(error.message);
  return data;
};

const PARTICIPANT_STORAGE_KEY = "ascend-participant-session";

export async function signInAdmin(email, password) {
  const client = requireClient();
  const result = unwrap(await client.auth.signInWithPassword({ email, password }));
  const profile = unwrap(await client.from("profiles").select("role").eq("id", result.user.id).single());
  if (profile.role !== "admin") {
    await client.auth.signOut();
    throw new Error("Akun ini tidak memiliki akses admin.");
  }
  return result;
}

export async function signOutAdmin() {
  return unwrap(await requireClient().auth.signOut());
}

export async function getAdminSession() {
  const client = requireClient();
  const { data, error } = await client.auth.getSession();
  if (error) throw new Error(error.message);
  if (!data.session) return null;
  const profile = unwrap(await client.from("profiles").select("role").eq("id", data.session.user.id).single());
  return profile.role === "admin" ? data.session : null;
}

export async function createQuizSession(title = "ASCEND QUIZ") {
  const data = unwrap(await requireClient().rpc("host_create_session", { p_title: title }));
  return data[0];
}

export async function addQuizQuestion(sessionId, question) {
  return unwrap(await requireClient().rpc("host_add_question", {
    p_session_id: sessionId,
    p_position: question.position,
    p_prompt: question.prompt,
    p_options: question.options,
    p_correct_option: question.correctOption,
    p_duration_seconds: question.durationSeconds ?? 20,
    p_base_points: question.basePoints ?? 500
  }));
}

export async function getHostQuestions(sessionId) {
  return unwrap(await requireClient().rpc("host_get_questions", { p_session_id: sessionId }));
}

export async function updateSessionQuestionLimit(sessionId, questionLimit) {
  return unwrap(await requireClient().rpc("host_update_session_question_limit", { p_session_id: sessionId, p_question_limit: questionLimit }));
}

export async function updateDraftSessionTitle(sessionId, title) {
  return unwrap(await requireClient().rpc("host_update_session_title", { p_session_id: sessionId, p_title: title }));
}

export async function updateQuizQuestion(sessionId, questionId, question) {
  return unwrap(await requireClient().rpc("host_update_question", {
    p_session_id: sessionId,
    p_question_id: questionId,
    p_prompt: question.prompt,
    p_options: question.options,
    p_correct_option: question.correctOption,
    p_duration_seconds: question.durationSeconds ?? 20,
    p_base_points: question.basePoints ?? 500
  }));
}

export async function deleteQuizQuestion(sessionId, questionId) {
  return unwrap(await requireClient().rpc("host_delete_question", { p_session_id: sessionId, p_question_id: questionId }));
}

export async function startQuizSession(sessionId) {
  return unwrap(await requireClient().rpc("host_start_session", { p_session_id: sessionId }));
}

export async function advanceQuizQuestion(sessionId) {
  return unwrap(await requireClient().rpc("host_advance_question", { p_session_id: sessionId }));
}

export async function advanceParticipantQuestion() {
  const credential = getParticipantCredential();
  if (!credential) throw new Error("Sesi peserta tidak ditemukan. Silakan bergabung kembali.");
  return unwrap(await requireClient().rpc("participant_advance_question", {
    p_participant_id: credential.participantId,
    p_access_token: credential.accessToken
  }));
}

export async function finishQuizSession(sessionId) {
  return unwrap(await requireClient().rpc("host_finish_session", { p_session_id: sessionId }));
}


export async function getAdminSessions() {
  const client = requireClient();
  return unwrap(await client.from("quiz_sessions").select("id, title, code, status, created_at, started_at, finished_at, current_question").order("created_at", { ascending: false }));
}

export async function getHostSession(sessionId) {
  const client = requireClient();
  return unwrap(await client.from("quiz_sessions").select("*").eq("id", sessionId).single());
}

export async function getHostParticipants(sessionId) {
  const client = requireClient();
  return unwrap(await client.from("participants").select("id, display_name, class_name, score, correct_answers, joined_at").eq("session_id", sessionId).order("joined_at"));
}

export async function joinQuiz(code, displayName, className) {
  const data = unwrap(await requireClient().rpc("join_quiz", {
    p_code: code.trim().toUpperCase(),
    p_display_name: displayName.trim(),
    p_class_name: className.trim()
  }));
  const participant = data[0];
  const history = JSON.parse(localStorage.getItem("ascend-participant-history") || "[]");\n  history.unshift({ title: participant.session_title, code: code.trim().toUpperCase(), displayName: displayName.trim(), className: className.trim(), joinedAt: new Date().toISOString() });\n  localStorage.setItem("ascend-participant-history", JSON.stringify(history.slice(0, 50)));\n  sessionStorage.setItem(PARTICIPANT_STORAGE_KEY, JSON.stringify({
    participantId: participant.participant_id,
    accessToken: participant.access_token,
    sessionId: participant.session_id,
    sessionTitle: participant.session_title,
    code: code.trim().toUpperCase(),
    displayName: displayName.trim(),
    className: className.trim()
  }));
  return participant;
}

export function getParticipantCredential() {
  const raw = sessionStorage.getItem(PARTICIPANT_STORAGE_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function clearParticipantCredential() {
  sessionStorage.removeItem(PARTICIPANT_STORAGE_KEY);
}

export async function getCurrentQuestion() {
  const credential = getParticipantCredential();
  if (!credential) throw new Error("Sesi peserta tidak ditemukan. Silakan bergabung kembali.");
  return unwrap(await requireClient().rpc("participant_get_current_question", {
    p_participant_id: credential.participantId,
    p_access_token: credential.accessToken
  }));
}

export async function submitQuizAnswer(selectedOption) {
  const credential = getParticipantCredential();
  if (!credential) throw new Error("Sesi peserta tidak ditemukan. Silakan bergabung kembali.");
  return unwrap(await requireClient().rpc("participant_submit_answer", {
    p_participant_id: credential.participantId,
    p_access_token: credential.accessToken,
    p_selected_option: selectedOption
  }));
}

export async function getQuizLeaderboard(code) {
  return unwrap(await requireClient().rpc("get_session_leaderboard", { p_code: code.trim().toUpperCase() }));
}
