import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Plus, Trash2, X } from "lucide-react";
import { useUser } from "../contexts/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

type Priority = "HIGH" | "MEDIUM" | "LOW";

type Task = {
  id: number;
  title: string;
  description?: string | null;
  completed: boolean;
  priority: Priority;
};

const priorityLabels: Record<Priority, string> = {
  HIGH: "ALTA",
  MEDIUM: "MÉDIA",
  LOW: "BAIXA",
};

export const Index = () => {
  const { user, isLoading, logout } = useUser();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<"TODAS" | "PENDENTES" | "FEITAS">("TODAS");
  const [tasksLoading, setTasksLoading] = useState(true);
  const [taskError, setTaskError] = useState("");
  const [logoutError, setLogoutError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const navigate = useNavigate();

  async function loadTasks() {
    setTasksLoading(true);
    setTaskError("");
    try {
      const response = await fetch(`${API_URL}/tasks`, { credentials: "include" });
      if (response.status === 404) {
        setTasks([]);
        return;
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível carregar as tarefas.");
      setTasks(data);
    } catch (error) {
      setTaskError(error instanceof Error ? error.message : "Não foi possível carregar as tarefas.");
    } finally {
      setTasksLoading(false);
    }
  }

  useEffect(() => {
    if (user) void loadTasks();
  }, [user]);

  if (isLoading) {
    return <main className="min-h-screen grid place-items-center bg-[#F4F0E6] font-body">Carregando sessão...</main>;
  }

  if (!user) return <Navigate to="/auth/login" replace />;

  const completed = tasks.filter((task) => task.completed).length;
  const pending = tasks.length - completed;

  const visibleTasks = useMemo(() => tasks.filter((task) => {
    if (filter === "PENDENTES") return !task.completed;
    if (filter === "FEITAS") return task.completed;
    return true;
  }), [tasks, filter]);

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
      navigate("/auth/login", { replace: true });
    } catch {
      setLogoutError("Não foi possível encerrar a sessão.");
    }
  }

  async function createTask(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;

    try {
      const response = await fetch(`${API_URL}/tasks`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), description: description.trim() || null, priority, completed: false }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível criar a tarefa.");
      setTasks((current) => [data, ...current]);
      setTitle("");
      setDescription("");
      setPriority("MEDIUM");
      setIsModalOpen(false);
    } catch (error) {
      setTaskError(error instanceof Error ? error.message : "Não foi possível criar a tarefa.");
    }
  }

  async function toggleTask(task: Task) {
    const nextCompleted = !task.completed;
    setTasks((current) => current.map((item) => item.id === task.id ? { ...item, completed: nextCompleted } : item));

    try {
      const response = await fetch(`${API_URL}/tasks/${task.id}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: nextCompleted }),
      });
      if (!response.ok) throw new Error("Não foi possível atualizar a tarefa.");
    } catch (error) {
      setTasks((current) => current.map((item) => item.id === task.id ? task : item));
      setTaskError(error instanceof Error ? error.message : "Não foi possível atualizar a tarefa.");
    }
  }

  async function deleteTask(taskId: number) {
    setTasks((current) => current.filter((task) => task.id !== taskId));
    try {
      await fetch(`${API_URL}/tasks/${taskId}`, { method: "DELETE", credentials: "include" });
    } catch {
      await loadTasks();
      setTaskError("Não foi possível excluir a tarefa.");
    }
  }

  const today = new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  }).format(new Date()).replace(".", "").toUpperCase();

  return (
    <main className="min-h-screen bg-[#E9E4D7] text-[#0A0A0A] lg:flex" style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(10,10,10,.055) 0 2px, transparent 1px 10px)" }}>
      <aside className="relative hidden h-screen w-[230px] shrink-0 flex-col bg-[#11101A] px-5 py-8 text-[#F4F0E6] lg:flex">
        <HalftoneDots />
        <div className="relative z-10">
          <div className="mb-7 inline-block -rotate-2 bg-[#E6FF00] px-3 py-2 font-body text-xs text-[#11101A]">[SEU PROJETO]</div>

          <nav className="space-y-2">
            <SidebarItem label="HOJE" value={pending} active />
            <SidebarItem label="EM BREVE" value={7} />
            <SidebarItem label="PROJETOS" value={4} />
            <SidebarItem label="CONCLUÍDAS" value={completed} />
          </nav>
        </div>

        <div className="relative z-10 mt-auto">
          {logoutError && <p className="mb-2 text-xs text-[#FF2D6F]">{logoutError}</p>}
          <button type="button" onClick={handleLogout} className="w-full border-2 border-[#FF2D6F] bg-white px-3 py-3 font-display text-lg text-[#0A0A0A] shadow-[4px_4px_0_#FF2D6F] transition hover:-translate-y-0.5">
            CONFIGURAÇÕES
          </button>
          <div className="mt-6 flex items-center gap-3">
            <div className="grid size-12 shrink-0 place-items-center rounded-full bg-[#FF2D6F] font-display text-sm text-white shadow-[3px_3px_0_#E6FF00]">
              {user.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate font-body text-xs text-[#E6FF00]">[SEU NOME]</p>
              <p className="truncate font-body text-xs">{user.name}</p>
            </div>
          </div>
          <div className="absolute inset-x-0 -bottom-8 h-6 -skew-x-[35deg] bg-[repeating-linear-gradient(-45deg,#E6FF00_0_12px,#11101A_12px_24px)]" />
        </div>
      </aside>

      <section className="min-w-0 flex-1 px-5 py-7 sm:px-8 lg:px-12 lg:py-8 xl:px-16">
        <div className="mx-auto max-w-[1060px]">
          <div className="mb-3 mt-1 font-body text-xs font-bold sm:text-sm">QUA, {today}</div>
          <div className="flex items-end justify-between gap-5">
            <h1 className="font-display text-5xl leading-none sm:text-[68px] lg:text-[78px]">HOJE</h1>
            <button type="button" onClick={() => setIsModalOpen(true)} className="mb-1 flex items-center gap-3 border-[3px] border-black bg-[#E6FF00] px-4 py-3 font-display text-lg shadow-[7px_7px_0_#0A0A0A] transition hover:-translate-y-1 hover:shadow-[10px_10px_0_#0A0A0A] sm:px-5 sm:text-xl">
              <Plus size={19} strokeWidth={3} /> NOVA TAREFA
            </button>
          </div>

          <div className="mt-5 mb-6 flex items-center gap-3 sm:gap-4">
            <span className="shrink-0 font-body text-xs sm:text-sm">{completed} DE {tasks.length} FEITAS</span>
            <div className="h-5 flex-1 border-2 border-black bg-[#F4F0E6]">
              <div className="h-full border-r-0 border-[#0A0A0A] bg-[repeating-linear-gradient(-45deg,#E6FF00_0_10px,#0A0A0A_10px_20px)] transition-all" style={{ width: `${tasks.length ? (completed / tasks.length) * 100 : 0}%` }} />
            </div>
          </div>

          <div className="mb-7 flex flex-wrap gap-2">
            {(["TODAS", "PENDENTES", "FEITAS"] as const).map((item) => (
              <button key={item} type="button" onClick={() => setFilter(item)} className={`border-2 border-black px-5 py-2.5 font-body text-xs sm:text-sm ${filter === item ? "bg-[#E6FF00]" : "bg-[#F4F0E6]"}`}>
                {item}
              </button>
            ))}
          </div>

          {taskError && <div role="alert" className="mb-4 border-2 border-[#FF2D6F] bg-white px-4 py-3 font-body text-sm">{taskError}</div>}

          {tasksLoading ? (
            <div className="border-2 border-black bg-white p-5 font-body">Carregando tarefas...</div>
          ) : (
            <div className="space-y-3">
              {visibleTasks.map((task) => (
                <article key={task.id} className="group relative flex min-h-[66px] items-center gap-3 border-[3px] border-black bg-[#F4F0E6] px-3 py-3 shadow-[5px_5px_0_#0A0A0A] sm:px-4">
                  <button type="button" onClick={() => void toggleTask(task)} aria-label={task.completed ? "Marcar como pendente" : "Marcar como concluída"} className={`grid size-5 shrink-0 place-items-center border-2 border-[#A6A3A0] bg-white ${task.completed ? "border-black bg-white" : ""}`}>
                    {task.completed && <span className="mb-1 text-xl leading-none">✓</span>}
                  </button>
                  <div className="min-w-0 flex-1">
                    <h2 className={`truncate font-body text-sm sm:text-[17px] ${task.completed ? "line-through opacity-60" : ""}`}>{task.title}</h2>
                    {task.description && <p className={`mt-0.5 truncate font-body text-xs uppercase text-black/70 ${task.completed ? "line-through opacity-60" : ""}`}>{task.description}</p>}
                  </div>
                  <span className={`shrink-0 border-2 border-black px-2.5 py-1 font-body text-xs ${(task.priority || "MEDIUM") === "HIGH" ? "bg-[#FF2D6F]" : (task.priority || "MEDIUM") === "MEDIUM" ? "bg-[#E6FF00]" : "bg-white"}`}>
                    {priorityLabels[(task.priority || "MEDIUM") as Priority]}
                  </span>
                  <button type="button" onClick={() => void deleteTask(task.id)} aria-label="Excluir tarefa" className="absolute -right-2 -top-2 grid size-7 translate-y-1 place-items-center border-2 border-black bg-white opacity-0 shadow-[2px_2px_0_#0A0A0A] transition group-hover:translate-y-0 group-hover:opacity-100">
                    <Trash2 size={14} />
                  </button>
                </article>
              ))}
              {visibleTasks.length === 0 && <div className="border-2 border-dashed border-black bg-[#F4F0E6]/70 px-5 py-10 text-center font-body text-sm">Nenhuma tarefa nesta seção.</div>}
            </div>
          )}
        </div>
      </section>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4" role="dialog" aria-modal="true">
          <form onSubmit={createTask} className="relative w-full max-w-md border-[3px] border-black bg-[#F4F0E6] p-6 shadow-[10px_10px_0_#0A0A0A]">
            <button type="button" onClick={() => setIsModalOpen(false)} className="absolute right-4 top-4" aria-label="Fechar"><X /></button>
            <h2 className="font-display text-3xl">NOVA TAREFA</h2>
            <label className="mt-5 block font-body text-sm">TÍTULO</label>
            <input value={title} onChange={(event) => setTitle(event.target.value)} autoFocus className="mt-2 w-full border-2 border-black bg-white p-3 outline-none font-body focus:shadow-[5px_5px_0_#E6FF00]" />
            <label className="mt-4 block font-body text-sm">DETALHE</label>
            <input value={description} onChange={(event) => setDescription(event.target.value)} className="mt-2 w-full border-2 border-black bg-white p-3 outline-none font-body focus:shadow-[5px_5px_0_#E6FF00]" />
            <label className="mt-4 block font-body text-sm">PRIORIDADE</label>
            <select value={priority} onChange={(event) => setPriority(event.target.value as Priority)} className="mt-2 w-full border-2 border-black bg-white p-3 font-body outline-none">
              <option value="HIGH">ALTA</option>
              <option value="MEDIUM">MÉDIA</option>
              <option value="LOW">BAIXA</option>
            </select>
            <button type="submit" className="mt-6 w-full border-2 border-black bg-[#E6FF00] p-3 font-display text-xl shadow-[5px_5px_0_#0A0A0A]">CRIAR TAREFA</button>
          </form>
        </div>
      )}
    </main>
  );
};

function SidebarItem({ label, value, active = false }: { label: string; value: number; active?: boolean }) {
  return (
    <button type="button" className={`flex w-full items-center justify-between px-3 py-3 text-left font-body text-sm transition ${active ? "bg-[#E6FF00] text-[#11101A]" : "hover:bg-white/5 text-[#E5DFD2]"}`}>
      <span>{label}</span><span className="grid size-6 place-items-center">{value}</span>
    </button>
  );
}

function HalftoneDots() {
  return <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-55" style={{ backgroundImage: "radial-gradient(#FF2D6F 0 2.5px, transparent 3px)", backgroundSize: "20px 20px", maskImage: "linear-gradient(150deg, transparent 25%, black 100%)" }} />;
}
