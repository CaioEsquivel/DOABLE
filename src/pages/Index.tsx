import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Plus, Trash2, Pencil, X,Check } from "lucide-react";
import { useUser } from "../contexts/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

type Priority = "HIGH" | "MEDIUM" | "LOW";

type Task = {
  id: number;
  title: string;
  description?: string | null;
  completed: boolean;
  priority: Priority;
  dueDate?: string | null;
  project?: string | null;
};

const priorityLabels: Record<Priority, string> = {
  HIGH: "ALTA",
  MEDIUM: "MÉDIA",
  LOW: "BAIXA",
};

export const Index = () => {
  const { user, setUser, isLoading, logout } = useUser();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<"TODAS" | "PENDENTES" | "FEITAS">("TODAS");
  const [section, setSection] = useState<"HOJE" | "EM BREVE" | "CONCLUÍDAS">("HOJE");
  const [sortBy, setSortBy] = useState<"PADRAO" | "ALTA" | "MEDIA" | "BAIXA">("PADRAO");
  const [tasksLoading, setTasksLoading] = useState(true);
  const [taskError, setTaskError] = useState("");
  const [logoutError, setLogoutError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [project, setProject] = useState("Show");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [sounds, setSounds] = useState(() => localStorage.getItem("doable:sounds") !== "false");
  const [isCreating, setIsCreating] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [confirmAction, setConfirmAction] = useState<{type:"TASK";taskId:number;title:string} | {type:"ACCOUNT"} | null>(null);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isConfirming, setIsConfirming] = useState(false);
  const navigate = useNavigate();

  async function loadTasks() {
    setTasksLoading(true);
    setTaskError("");
    try {
      const response = await fetch(`${API_URL}/tasks`, { credentials: "include" });
      if (response.status === 404) { setTasks([]); return; }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível carregar as tarefas.");
      setTasks(data.map((task: Task) => ({ ...task, priority: normalizePriority(task.priority) })));
    } catch (error) {
      setTaskError(error instanceof Error ? error.message : "Não foi possível carregar as tarefas.");
    } finally {
      setTasksLoading(false);
    }
  }

  useEffect(() => { if (user) void loadTasks(); }, [user]);
  useEffect(() => { if (user) { setProfileName(user.name); setProfileEmail(user.email); } }, [user]);

  const completed = tasks.filter((task) => task.completed).length;
  const todayKey = getTodayKey();
  const soonCount = tasks.filter((task) => {
    if (task.completed || !task.dueDate) return false;
    const dueKey = getDateKey(task.dueDate);
    return dueKey > todayKey;
  }).length;
  const pending = tasks.filter((task) => {
    if (task.completed) return false;
    if (!task.dueDate) return true;
    const dueKey = getDateKey(task.dueDate);
    return dueKey <= todayKey;
  }).length;

  const visibleTasks = useMemo(() => {
    const filtered = tasks.filter((task) => {
      if (section === "CONCLUÍDAS") return task.completed;
      if (task.completed) return false;
      if (!task.dueDate) return section === "HOJE";

      const dueKey = getDateKey(task.dueDate);
      if (section === "EM BREVE") return dueKey > todayKey;
      return dueKey <= todayKey;
    }).filter((task) => filter === "TODAS" || (filter === "PENDENTES" ? !task.completed : task.completed));

    const rank: Record<Priority, number> = { HIGH: 0, MEDIUM: 1, LOW: 2 };
    return [...filtered].sort((a, b) => {
      if (sortBy !== "PADRAO") {
        const selected = sortBy === "ALTA" ? "HIGH" : sortBy === "MEDIA" ? "MEDIUM" : "LOW";
        if (a.priority === selected && b.priority !== selected) return -1;
        if (a.priority !== selected && b.priority === selected) return 1;
      }
      return rank[a.priority] - rank[b.priority];
    });
  }, [tasks, filter, section, sortBy, todayKey]);

  if (isLoading) return <main className="min-h-screen grid place-items-center bg-[#F4F0E6] font-body">Carregando sessão...</main>;
  if (!user) return <Navigate to="/auth/login" replace />;

  async function handleLogout() {
    setLogoutError("");
    try { await logout(); navigate("/auth/login", { replace: true }); }
    catch { setLogoutError("Não foi possível encerrar a sessão."); }
  }

  async function saveTask(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    setIsCreating(true);
    setTaskError("");
    try {
      const response = await fetch(editingTaskId ? `${API_URL}/tasks/${editingTaskId}` : `${API_URL}/tasks`, {
        method: editingTaskId ? "PUT" : "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), description: description.trim() || null, priority, dueDate: dueDate || null, project, completed: false }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível salvar a tarefa.");
      const normalizedTask = { ...data, priority: normalizePriority(data.priority) } as Task;
      setTasks((current) => editingTaskId ? current.map((task) => task.id === editingTaskId ? normalizedTask : task) : [normalizedTask, ...current]);
      resetTaskForm();
    } catch (error) {
      setTaskError(error instanceof Error ? error.message : "Não foi possível salvar a tarefa.");
    } finally { setIsCreating(false); }
  }

  function resetTaskForm() {
    setTitle(""); setDescription(""); setDueDate(""); setProject("Show"); setPriority("MEDIUM"); setEditingTaskId(null); setIsModalOpen(false);
  }

  function openCreateTask() { resetTaskForm(); setIsModalOpen(true); }
  function openEditTask(task: Task) {
    setEditingTaskId(task.id); setTitle(task.title); setDescription(task.description || ""); setPriority(normalizePriority(task.priority)); setProject(task.project || "Show");
    setDueDate(task.dueDate ? getDateKey(task.dueDate) : ""); setIsModalOpen(true);
  }

  async function toggleTask(task: Task) {
    const nextCompleted = !task.completed;
    setTasks((current) => current.map((item) => item.id === task.id ? { ...item, completed: nextCompleted } : item));
    try {
      const response = await fetch(`${API_URL}/tasks/${task.id}`, { method: "PUT", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ completed: nextCompleted }) });
      if (!response.ok) throw new Error("Não foi possível atualizar a tarefa.");
      const updated = await response.json();
      const normalizedUpdated = { ...updated, priority: normalizePriority(updated.priority) } as Task;
      setTasks((current) => current.map((item) => item.id === task.id ? normalizedUpdated : item));
      if (nextCompleted && sounds) playCompletionSound();
    } catch (error) {
      setTasks((current) => current.map((item) => item.id === task.id ? task : item));
      setTaskError(error instanceof Error ? error.message : "Não foi possível atualizar a tarefa.");
    }
  }

  async function deleteTask(taskId: number) {
    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}`, { method: "DELETE", credentials: "include" });
      if (!response.ok) throw new Error("Não foi possível excluir a tarefa.");
      setTasks((current) => current.filter((task) => task.id !== taskId));
    } catch (error) {
      await loadTasks(); setTaskError(error instanceof Error ? error.message : "Não foi possível excluir a tarefa.");
    }
  }

  async function saveSettings(event: FormEvent) {
    event.preventDefault();
    if (!profileName.trim()) return;
    setIsSavingSettings(true);
    setTaskError("");
    try {
      const response = await fetch(`${API_URL}/auth/me`, { method: "PUT", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: profileName.trim(), email: profileEmail }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível salvar as configurações.");
      setUser(data); localStorage.setItem("doable:sounds", String(sounds)); setIsSettingsOpen(false);
    } catch (error) {
      setTaskError(error instanceof Error ? error.message : "Não foi possível salvar as configurações.");
    } finally { setIsSavingSettings(false); }
  }

  async function handleDeleteTask() {
    if (!confirmAction || confirmAction.type !== "TASK") return;
    await deleteTask(confirmAction.taskId); setConfirmAction(null);
  }

  async function handleDeleteAccount() {
    if (!confirmPassword.trim()) return;
    setIsConfirming(true); setTaskError("");
    try {
      const response = await fetch(`${API_URL}/auth/delete-account`, { method: "DELETE", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: confirmPassword }) });
      const data = await response.json();
      if (!response.ok || data.error) throw new Error(data.error || "Não foi possível remover a conta.");
      await logout(); setConfirmAction(null); setConfirmPassword(""); navigate("/auth/register", { replace: true });
    } catch (error) {
      setTaskError(error instanceof Error ? error.message : "Não foi possível remover a conta.");
    } finally { setIsConfirming(false); }
  }

  const date = new Date();
  const today = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit", month: "short" }).format(date).replace(".", "").toUpperCase();

  return (
    <main className="min-h-screen bg-[#E9E4D7] text-[#0A0A0A] lg:flex" style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(10,10,10,.055) 0 2px, transparent 1px 10px)" }}>
      <aside className="relative hidden h-screen w-[230px] shrink-0 flex-col bg-[#11101A] px-6 overflow-x-hidden py-8 text-[#F4F0E6] lg:flex">
        <HalftoneDots />
        <div className="relative z-10">
          <div className="mb-7 inline-block -rotate-2 bg-[#E6FF00] px-3 py-2 font-body text-xs text-[#11101A]">[DOABLE]</div>
          <nav className="space-y-2">
            <SidebarItem label="HOJE" value={pending} active={section === "HOJE"} onClick={() => { setSection("HOJE"); setFilter("TODAS"); }} />
            <SidebarItem label="EM BREVE" value={soonCount} active={section === "EM BREVE"} onClick={() => { setSection("EM BREVE"); setFilter("TODAS"); }} />
            <SidebarItem label="CONCLUÍDAS" value={completed} active={section === "CONCLUÍDAS"} onClick={() => { setSection("CONCLUÍDAS"); setFilter("TODAS"); }} />
          </nav>
        </div>
        <div className="relative z-10 mt-auto">
          {logoutError && <p className="mb-2 text-xs text-[#FF2D6F]">{logoutError}</p>}
          <button type="button" onClick={() => setIsSettingsOpen(true)} className="w-full border-2 bg-white px-3 py-1 hover:bg-black/80  hover:text-yellow-300  border-white cursor-pointer font-display text-lg text-[#0A0A0A] transition-all duration-150">CONFIGURAÇÕES</button>
          <div className="mt-6 flex items-center p-1 rounded-xl gap-3"><div className="grid size-12 shrink-0 place-items-center rounded-full border-2 border-white bg-[#F4F0E6] font-display text-[#0A0A0A]">{user.name.slice(0,2).toUpperCase()}</div><p className="truncate font-body text-[15px] bg-black/80 p-1 rounded-lg text-[#F4F0E6]">[ {user.name} ]</p></div>
        </div>
      </aside>

      <section className="min-w-0 flex-1 px-5 py-7 sm:px-8 lg:px-12 lg:py-8 xl:px-16">
        <div className="mx-auto max-w-[1060px]">
          <div className="mb-3 mt-1 font-body text-xs font-bold sm:text-sm">{today}</div>
          <div className="flex items-end justify-between gap-5"><h1 className="font-display text-5xl leading-none sm:text-[68px] lg:text-[78px]">{section}</h1><button type="button" onClick={openCreateTask} className="mb-1 flex items-center gap-3 border-[3px] border-black bg-[#E6FF00] px-4 py-3 font-display text-lg shadow-[7px_7px_0_#0A0A0A] hover:bg-orange-400 cursor-pointer hover:shadow-[10px_10px_0_#0A0A0A] sm:px-5 sm:text-xl"><Plus size={19} /> NOVA TAREFA</button></div>
          <div className="mt-5 mb-6 flex items-center gap-3"><span className="shrink-0 font-body text-xs">{completed} DE {tasks.length} FEITAS</span><div className="h-5 flex-1 border-2 border-black bg-[#F4F0E6]"><div className="h-full bg-[repeating-linear-gradient(-45deg,#E6FF00_0_10px,#0A0A0A_10px_20px)] transition-all duration-700" style={{ width: `${tasks.length ? completed/tasks.length*100 : 0}%` }} /></div></div>
          <div className="mb-7 flex flex-wrap items-center gap-2">
            {(["TODAS","PENDENTES","FEITAS"] as const).map((item) => <button key={item} type="button" onClick={() => setFilter(item)} className={`border-2 border-black cursor-pointer px-5 py-2.5 font-body text-xs sm:text-sm ${filter === item ? "bg-[#E6FF00]" : "bg-[#F4F0E6] hover:bg-gray-300"}`}>{item}</button>)}
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value as typeof sortBy)} className="border-2 border-black bg-white px-4 py-2 font-body text-sm cursor-pointer"><option value="PADRAO">Prioridade Padrão</option><option value="ALTA">Prioridade Alta</option><option value="MEDIA">Prioridade Média</option><option value="BAIXA">Prioridade Baixa</option></select>
          </div>
          {taskError && <div role="alert" className="mb-4 border-2 border-[#FF2D6F] bg-white px-4 py-3 font-body text-sm">{taskError}</div>}
          {tasksLoading ? <div className="border-2 border-black bg-white p-5 font-body">Carregando tarefas...</div> : <div className="space-y-3">
            {visibleTasks.map((task) => <article key={task.id} className="group relative flex min-h-[66px] items-center gap-3 border-[3px] border-black bg-[#F4F0E6] px-3 py-3 shadow-[5px_5px_0_#0A0A0A]">
              <button type="button" onClick={() => void toggleTask(task)} className="grid size-5 shrink-0 place-items-center border-2 border-[#A6A3A0] cursor-pointer bg-white">{task.completed && <Check size={16} />}</button>
              <div className="min-w-0 flex-1"><h2 className={`truncate font-body text-sm ${task.completed ? "line-through opacity-60" : ""}`}>{task.title}</h2>{task.dueDate && <p className="mt-0.5 font-body text-[11px] text-black/60">{formatDueDate(task.dueDate)}</p>}</div>
              {(() => { const taskPriority = normalizePriority(task.priority); return <span className={`border-2 border-black px-2.5 py-1 font-body text-xs ${taskPriority === "HIGH" ? "bg-[#FF2D6F]" : taskPriority === "MEDIUM" ? "bg-[#E6FF00]" : "bg-white"}`}>{priorityLabels[taskPriority]}</span>; })()}
              <button type="button" onClick={() => openEditTask(task)} className="absolute -right-10 -top-2 grid size-7 place-items-center border-2 border-black bg-[#E6FF00] opacity-0 shadow-[2px_2px_0_#0A0A0A] transition group-hover:opacity-100 cursor-pointer"><Pencil size={14} /></button>
              <button type="button" onClick={() => setConfirmAction({type:"TASK",taskId:task.id,title:task.title})} className="absolute -right-2 -top-2 grid size-7 place-items-center border-2 border-black bg-white opacity-0 shadow-[2px_2px_0_#0A0A0A] transition group-hover:opacity-100 cursor-pointer"><Trash2 size={14} /></button>
            </article>)}
            {visibleTasks.length === 0 && <div className="border-2 border-dashed border-black px-5 py-10 text-center font-body text-sm">Nenhuma tarefa nesta seção.</div>}
          </div>}
        </div>
      </section>

      {isModalOpen && <div className="fixed inset-0 z-50 grid place-items-center p-4 backdrop-blur-[3px]" style={{ backgroundColor:"rgba(17,16,26,.96)", backgroundImage:"radial-gradient(#FF2D6F 0 2.5px, transparent 3px)", backgroundSize:"18px 18px" }}><form onSubmit={saveTask} className="relative w-[min(620px,calc(100vw-32px))] border-[3px] border-black bg-[#F4F0E6] px-5 py-4 shadow-[10px_10px_0_#FF2D6F]"><TapeTop /><button type="button" onClick={resetTaskForm} className="absolute left-[96%] -top-5 z-20 grid size-9 place-items-center border-2 border-black bg-white cursor-pointer"><X size={18} /></button><h2 className="mb-4 bg-[#11101A] px-5 py-2 font-display text-3xl text-white">{editingTaskId ? "EDITAR TAREFA" : "NOVA TAREFA"}</h2>
        <label className="block font-body text-sm">TÍTULO</label><input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="O que precisa ser feito?" autoFocus className="mt-1 mb-3 h-11 w-full border-2 border-black bg-white px-4 font-body shadow-[5px_5px_0_#0A0A0A]" />
        <label className="block font-body text-sm">DESCRIÇÃO</label><textarea value={description} onChange={(event) => setDescription(event.target.value)} className="mt-1 mb-3 h-16 w-full resize-none border-2 border-black bg-white px-4 py-2 font-body shadow-[5px_5px_0_#0A0A0A]" />
        <div className="grid grid-cols-2 gap-3"><div><label className="block font-body text-sm">PRAZO</label><input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} className="mt-1 h-11 w-full border-2 border-black bg-white px-4 font-body" /></div><div><label className="block font-body text-sm">PROJETO</label><select value={project} onChange={(event) => setProject(event.target.value)} className="mt-1 h-11 w-full border-2 border-black bg-white px-4 font-body"><option>Show</option><option>Casa</option><option>Trabalho</option></select></div></div>
        <fieldset className="mt-3"><legend className="font-body text-sm">PRIORIDADE</legend><div className="mt-1 grid grid-cols-3 gap-3">{(["LOW","MEDIUM","HIGH"] as Priority[]).map((item) => <label key={item} className="flex h-10 cursor-pointer items-center justify-center border-2 border-black bg-white font-body text-sm"><input type="radio" checked={priority === item} onChange={() => setPriority(item)} className="mr-2 accent-black" />{priorityLabels[item]}</label>)}</div></fieldset>
        <div className="mt-4 flex justify-end gap-3"><button type="button" onClick={resetTaskForm} className="border-2 border-black bg-white px-6 py-2.5 font-display cursor-pointer">CANCELAR</button><button type="submit" disabled={isCreating} className="border-2 border-black bg-[#E6FF00] px-6 py-2.5 font-display cursor-pointer">{isCreating ? (editingTaskId ? "EDITANDO..." : "CRIANDO...") : (editingTaskId ? "SALVAR ALTERAÇÕES" : "CRIAR TAREFA")} →</button></div>
      </form></div>}

      {isSettingsOpen && <div className="fixed inset-0 z-50 grid place-items-center p-4 backdrop-blur-[3px]" style={{ backgroundColor:"rgba(17,16,26,.96)", backgroundImage:"radial-gradient(#FF2D6F 0 2.5px, transparent 3px)", backgroundSize:"18px 18px" }}><form onSubmit={saveSettings} className="relative w-[min(620px,calc(100vw-32px))] border-[3px] border-black bg-[#F4F0E6] px-5 py-4 shadow-[10px_10px_0_#FF2D6F]"><TapeTop /><button type="button" onClick={() => setIsSettingsOpen(false)} className="absolute left-[96%] -top-5 grid size-9 place-items-center border-2 border-black bg-white cursor-pointer"><X size={18} /></button><h2 className="mb-4 bg-[#11101A] px-5 py-2 font-display text-3xl text-white">CONFIGURAÇÕES</h2><span className="bg-[#11101A] px-3 py-1 font-body text-xs text-white">PERFIL</span><div className="mt-3 grid grid-cols-2 gap-3"><div><label className="font-body text-sm">NOME</label><input value={profileName} onChange={(event) => setProfileName(event.target.value)} className="mt-1 h-11 w-full border-2 border-black px-4 font-body" /></div><div><label className="font-body text-sm">E-MAIL</label><input disabled value={profileEmail} className="mt-1 h-11 w-full border-2 border-black px-4 font-body bg-gray-200" /></div></div><span className="mt-4 inline-block bg-[#11101A] px-3 py-1 font-body text-xs text-white">PREFERÊNCIAS</span><PreferenceRow label="Sons" detail="Efeito ao concluir uma tarefa" checked={sounds} onChange={setSounds} /><div className="mt-4 flex items-center justify-between"><button type="button" onClick={handleLogout} className="font-body text-xs underline cursor-pointer">ENCERRAR SESSÃO</button><button type="button" onClick={() => {setConfirmPassword("");setConfirmAction({type:"ACCOUNT"});}} className="font-body text-xs underline text-red-600 cursor-pointer">REMOVER CONTA</button><div className="flex gap-3"><button type="button" onClick={() => setIsSettingsOpen(false)} className="border-2 border-black bg-white px-5 py-2.5 font-display cursor-pointer">CANCELAR</button><button type="submit" disabled={isSavingSettings} className="border-2 border-black bg-[#E6FF00] px-5 py-2.5 font-display cursor-pointer">{isSavingSettings ? "SALVANDO..." : "SALVAR"}</button></div></div></form></div>}

      {confirmAction && <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-[#11101A]/95"><div className="relative w-[min(620px,calc(100vw-32px))] border-[3px] border-black bg-[#F4F0E6] p-5 shadow-[10px_10px_0_#FF2D6F]"><h2 className="mb-4 bg-[#11101A] px-5 py-2 font-display text-3xl text-white">{confirmAction.type === "TASK" ? "CONFIRMAR EXCLUSÃO" : "REMOVER CONTA"}</h2>{confirmAction.type === "TASK" ? <p className="mb-6 font-body">Excluir "{confirmAction.title}"?</p> : <div className="mb-6"><p className="mb-3 font-body">Esta ação removerá sua conta e tarefas.</p><input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Digite sua senha" className="h-11 w-full border-2 border-black px-4 font-body" /></div>}<div className="flex justify-end gap-3"><button type="button" onClick={() => setConfirmAction(null)} className="border-2 border-black bg-white px-5 py-2.5 font-display cursor-pointer">CANCELAR</button><button type="button" disabled={isConfirming || (confirmAction.type === "ACCOUNT" && !confirmPassword.trim())} onClick={confirmAction.type === "TASK" ? handleDeleteTask : handleDeleteAccount} className="border-2 border-black bg-[#FF2D6F] px-5 py-2.5 font-display cursor-pointer">{confirmAction.type === "TASK" ? "EXCLUIR" : "REMOVER CONTA"}</button></div></div></div>}
    </main>
  );
};

function SidebarItem({ label, value, active = false, onClick }: { label: string; value: number; active?: boolean; onClick: () => void }) { return <button type="button" onClick={onClick} className={`flex w-full cursor-pointer items-center justify-between px-3 py-3 text-left font-body text-sm ${active ? "bg-[#E6FF00] text-[#11101A]" : "hover:bg-white/5 text-[#E5DFD2]"}`}><span>{label}</span><span>{value}</span></button>; }

function HalftoneDots({ fade = 1 }: { fade?: number }) { const opacity = Math.min(1, Math.max(0, fade)); return <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ opacity, backgroundImage:"radial-gradient(#FF2D6F 0 3px, transparent 3px)", backgroundSize:"20px 20px", maskImage:"linear-gradient(to top,#000 0%,#000 38%,transparent 50%)" }} />; }

function TapeTop() { return <><div className="absolute -left-7 -top-6 h-8 w-28 rotate-[325deg] bg-[#E6FF00]" /><div className="absolute -right-7 -top-6 h-8 w-28 rotate-[35deg] bg-[#E6FF00]" /></>; }

function playCompletionSound() { const AudioContextClass = window.AudioContext; if (!AudioContextClass) return; const context = new AudioContextClass(); const oscillator = context.createOscillator(); const gain = context.createGain(); oscillator.frequency.setValueAtTime(520, context.currentTime); oscillator.frequency.setValueAtTime(680, context.currentTime + 0.08); gain.gain.setValueAtTime(0.035, context.currentTime); oscillator.connect(gain); gain.connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + 0.17); }

function PreferenceRow({ label, detail, checked, onChange }: { label:string; detail?:string; checked:boolean; onChange:(value:boolean)=>void }) { return <div className="mt-2 flex items-center justify-between border-2 border-black bg-white p-3 font-body text-sm"><div><p>{label}</p>{detail && <p className="text-xs text-black/70">{detail}</p>}</div><button type="button" onClick={() => onChange(!checked)} className={`grid size-10 place-items-center rounded-full border-2 ${checked ? "border-black bg-[#E6FF00]" : "border-gray-400 bg-white"}`}><Check size={18} /></button></div>; }

const normalizePriority = (priority: unknown): Priority => {
  return priority === "HIGH" || priority === "LOW" || priority === "MEDIUM"
    ? priority
    : "MEDIUM";
};

const getDateKey = (value: string) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const isoDateMatch = value.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoDateMatch) return isoDateMatch[1];

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getTodayKey = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDueDate = (value: string) => {
  const dateKey = getDateKey(value);
  if (!dateKey) return "";
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" })
    .format(new Date(year, month - 1, day))
    .replace(".", "")
    .toUpperCase();
};
