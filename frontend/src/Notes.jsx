import { useState, useEffect } from "react";

const API = import.meta.env.VITE_API_URL;
const btn =
  "px-3.5 py-2 rounded-md text-xs font-semibold transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed";
const blue = `${btn} bg-blue-600 text-white hover:bg-blue-700`;
const gray = `${btn} bg-slate-100 text-slate-700 hover:bg-slate-200`;
const box =
  "w-full h-24 border border-slate-200 rounded-lg p-3 text-[15px] bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition";

export default function Notes({ token, logout }) {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState("");
  const [edit, setEdit] = useState(null); // { id, text }
  const [busy, setBusy] = useState(["load"]); // Shuruat mein 'load' rakha hai taaki turant skeleton dikhe
  const [toast, setToast] = useState("");
  
  const notify = (m) => {
    setToast(m);
    setTimeout(() => setToast(""), 2000);
  };

  const request = async (path, method = "GET", body) => {
    const res = await fetch(API + path, {
      method,
      headers: { "Content-Type": "application/json", Authorization: token },
      body: body && JSON.stringify(body),
    });
    if (res.status === 401) logout();
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error || "Request failed");
    return data;
  };

  const run = async (key, task) => {
    setBusy((prev) => (prev.includes(key) ? prev : [...prev, key]));
    try {
      await task();
    } catch (err) {
      notify(err.message);
    }
    setBusy((prev) => prev.filter((k) => k !== key));
  };

  useEffect(() => {
    run("load", async () => setNotes(await request("/notes")));
  }, [token]);

  const patch = (id, changes) =>
    setNotes((prev) =>
      prev.map((n) => (n._id === id ? { ...n, ...changes } : n)),
    );

  const add = () =>
    run("add", async () => {
      const note = await request("/notes", "POST", { text });
      setNotes((prev) => [note, ...prev]);
      setText("");
    });

  const save = ({ id, text }) =>
    run(`save-${id}`, async () => {
      patch(id, await request(`/notes/${id}`, "PUT", { text }));
      setEdit((cur) => (cur?.id === id ? null : cur));
    });

  const remove = (id) =>
    run(`delete-${id}`, async () => {
      await request(`/notes/${id}`, "DELETE");
      setNotes((prev) => prev.filter((n) => n._id !== id));
    });

  const summarize = (id) =>
    run(`sum-${id}`, async () =>
      patch(id, await request(`/notes/${id}/summarize`, "POST")),
    );

  return (
    <div className="min-h-screen bg-[#f4f6f9] py-8 px-4 text-slate-800">
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">My Notes</h2>
         <img src="/note.png" alt="संक्षेपिका" className="w-8 h-8 rounded-lg bg-white p-1 shadow-sm" />
          <button onClick={logout} className={`${btn} bg-red-600 text-white hover:bg-red-700`}>
            Logout
          </button>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm">
          <textarea
            className={box}
            maxLength={2000}
            placeholder="Write a note..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="flex items-center justify-between mt-3">
            <button
              onClick={add}
              disabled={!text.trim() || busy.includes("add")}
              className={blue}
            >
              {busy.includes("add") ? "Adding..." : "Add Note"}
            </button>
            <span className="text-xs text-slate-400">{text.length}/2000</span>
          </div>
        </div>

        {/* 1. Skeleton Loader (Jab notes backend se load ho rahe hon) */}
        {busy.includes("load") ? (
          <div className="space-y-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 animate-pulse space-y-3"
              >
                <div className="h-4 bg-slate-200 rounded w-4/5"></div>
                <div className="h-4 bg-slate-200 rounded w-3/5"></div>
                <div className="h-3 bg-slate-100 rounded w-1/4 mt-2"></div>
                <div className="flex gap-2.5 pt-2">
                  <div className="h-8 bg-slate-200 rounded-md w-24"></div>
                  <div className="h-8 bg-slate-200 rounded-md w-16"></div>
                  <div className="h-8 bg-slate-200 rounded-md w-16"></div>
                </div>
              </div>
            ))}
          </div>
        ) : !notes.length ? (
          /* 2. Empty State */
          <p className="text-center text-slate-500 py-8">
            No notes yet. Start by writing one above!
          </p>
        ) : (
          /* 3. Asli Notes List */
          notes.map((n) => (
            <div
              key={n._id}
              className="bg-white rounded-xl p-5 shadow-sm space-y-3"
            >
              {edit?.id === n._id ? (
                <>
                  <textarea
                    className={box}
                    value={edit.text}
                    onChange={(e) => setEdit({ id: n._id, text: e.target.value })}
                  />
                  <div className="flex gap-2.5">
                    <button
                      onClick={() => save(edit)}
                      disabled={
                        !edit.text.trim() || busy.includes(`save-${n._id}`)
                      }
                      className={blue}
                    >
                      Save
                    </button>
                    <button onClick={() => setEdit(null)} className={gray}>
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <p className="text-[15px] whitespace-pre-line">{n.text}</p>
              )}

              {n.createdAt && (
                <p className="text-xs text-slate-400">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              )}

              {/* AI Summary Generating Skeleton */}
              {busy.includes(`sum-${n._id}`) && (
                <div className="bg-violet-50/70 border-l-4 border-violet-400 px-4 py-3 rounded-r-lg animate-pulse space-y-2">
                  <div className="h-3 bg-violet-200 rounded w-24"></div>
                  <div className="h-3 bg-violet-200 rounded w-full"></div>
                  <div className="h-3 bg-violet-200 rounded w-4/5"></div>
                </div>
              )}

              {/* Asli AI Summary */}
              {n.summary && !busy.includes(`sum-${n._id}`) && (
                <div className="bg-violet-50 border-l-4 border-violet-600 px-4 py-3 rounded-r-lg text-sm">
                  <div className="flex justify-between text-xs font-bold text-violet-700">
                    <span>✨ AI SUMMARY</span>
                    <button
                      onClick={() =>
                        navigator.clipboard
                          .writeText(n.summary)
                          .then(() => notify("Copied!"))
                      }
                      className="cursor-pointer hover:underline"
                    >
                      Copy
                    </button>
                  </div>
                  <ul className="mt-2 list-disc pl-5 space-y-1 text-sm text-slate-700">
                    {n.summary
                      .split("\n")
                      .filter(Boolean)
                      .map((l, i) => (
                        <li key={i}>{l.replace(/^[-•*]\s*/, "")}</li>
                      ))}
                  </ul>
                </div>
              )}

              <div className="flex gap-2.5">
                <button
                  onClick={() => summarize(n._id)}
                  disabled={busy.includes(`sum-${n._id}`)}
                  className={`${btn} bg-purple-100 text-purple-800 hover:bg-purple-200`}
                >
                  {busy.includes(`sum-${n._id}`)
                    ? "Summarizing..."
                    : "✨ AI Summary"}
                </button>
                <button
                  onClick={() => setEdit({ id: n._id, text: n.text })}
                  className={gray}
                >
                  Edit
                </button>
                <button
                  onClick={() =>
                    window.confirm("Delete this note?") && remove(n._id)
                  }
                  className={`${btn} bg-red-100 text-red-700 hover:bg-red-200`}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-sm px-4 py-2 rounded-lg shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
