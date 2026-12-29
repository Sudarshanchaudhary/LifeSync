
import { useEffect, useRef, useState } from "react";
import {
  StickyNote,
  Plus,
  Pin,
  Pencil,
  Trash2
} from "lucide-react";
import API from "../api/api";

function QuickNotes({ searchQuery = "" }) {
  const notesRef = useRef(null);

  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNotes = async () => {
    try {
      setError("");
      const response = await API.get("/quick-notes");
      setNotes(response.data.notes || []);
    } catch (err) {
      setError("Unable to load notes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const searchText = searchQuery.trim().toLowerCase();

  const filteredNotes = notes.filter((note) =>
    note.title.toLowerCase().includes(searchText) ||
    (note.content || "").toLowerCase().includes(searchText)
  );

  useEffect(() => {
    if (searchQuery.trim().length >= 3 && filteredNotes.length > 0) {
      notesRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  }, [searchQuery, filteredNotes.length]);

  const addNote = async () => {
    const title = prompt("Enter note title:");
    if (!title || !title.trim()) return;

    const content = prompt("Enter note description:");
    if (!content || !content.trim()) return;

    try {
      setError("");

      await API.post("/quick-notes", {
        title: title.trim(),
        content: content.trim(),
        is_pinned: 0
      });

      await fetchNotes();
    } catch (err) {
      setError("Unable to add note. Please try again.");
    }
  };

  const editNote = async (note) => {
    const newTitle = prompt("Edit note title:", note.title);
    if (!newTitle || !newTitle.trim()) return;

    const newContent = prompt(
      "Edit note description:",
      note.content || ""
    );

    if (!newContent || !newContent.trim()) return;

    try {
      setError("");

      await API.put(`/quick-notes/${note.id}`, {
        title: newTitle.trim(),
        content: newContent.trim(),
        is_pinned: Number(note.is_pinned)
      });

      await fetchNotes();
    } catch (err) {
      setError("Unable to update note. Please try again.");
    }
  };

  const togglePin = async (note) => {
    try {
      setError("");

      await API.put(`/quick-notes/${note.id}`, {
        title: note.title,
        content: note.content || "",
        is_pinned: Number(note.is_pinned) === 1 ? 0 : 1
      });

      await fetchNotes();
    } catch (err) {
      setError("Unable to update pin status.");
    }
  };

  const deleteNote = async (id) => {
    if (!window.confirm("Are you sure you want to delete this note?")) {
      return;
    }

    try {
      setError("");

      await API.delete(`/quick-notes/${id}`);
      await fetchNotes();
    } catch (err) {
      setError("Unable to delete note. Please try again.");
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div
      ref={notesRef}
      className="min-w-0 bg-[#111426] border border-white/10 rounded-2xl p-4 sm:p-5 md:p-6 mt-6 md:mt-8"
    >
      <div className="flex justify-between items-center gap-3 mb-5 sm:mb-6">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-white">Quick Notes</h2>
          <p className="text-gray-500 text-sm mt-1">
            Save your important thoughts
          </p>
        </div>

        <div className="bg-violet-500/10 p-2.5 sm:p-3 rounded-xl shrink-0">
          <StickyNote size={22} className="text-violet-400" />
        </div>
      </div>

      {error && (
        <p className="text-red-400 text-sm mb-4">{error}</p>
      )}

      {loading ? (
        <p className="text-gray-400 text-sm">Loading notes...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">

          {filteredNotes.map((note) => (
            <div
              key={note.id}
              className={`min-w-0 bg-[#1a1e33] border ${
                Number(note.is_pinned) === 1
                  ? "border-violet-500/50"
                  : "border-white/10"
              } rounded-xl p-3 sm:p-4`}
            >
              <div className="flex justify-between items-start gap-2 mb-3">
                <h3 className="text-white font-semibold text-sm break-words min-w-0">
                  {note.title}
                </h3>

                <button
                  onClick={() => togglePin(note)}
                  className={`shrink-0 ${
                    Number(note.is_pinned) === 1
                      ? "text-violet-400"
                      : "text-gray-500 hover:text-violet-400"
                  }`}
                  title="Pin / Unpin Note"
                >
                  <Pin size={16} />
                </button>
              </div>

              <p className="text-gray-400 text-sm leading-6 break-words">
                {note.content || "No description"}
              </p>

              <div className="flex justify-between items-center gap-3 mt-4">
                <p className="text-gray-500 text-xs">
                  {formatDate(note.updated_at || note.created_at)}
                </p>

                <div className="flex gap-3 shrink-0">
                  <button
                    onClick={() => editNote(note)}
                    className="text-blue-400 hover:text-blue-300 p-1"
                    title="Edit Note"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    onClick={() => deleteNote(note.id)}
                    className="text-red-400 hover:text-red-300 p-1"
                    title="Delete Note"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {filteredNotes.length === 0 && (
            <p className="text-gray-500 text-sm py-3">
              {searchText
                ? "No matching notes found."
                : "No notes found. Add your first note!"}
            </p>
          )}
        </div>
      )}

      <button
        onClick={addNote}
        className="mt-5 flex items-center gap-2 text-violet-400 text-sm hover:text-violet-300"
      >
        <Plus size={17} />
        Add New Note
      </button>
    </div>
  );
}

export default QuickNotes;
