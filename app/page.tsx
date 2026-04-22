// /app/page.tsx
"use client";

import { useEffect, useState } from "react";
import { KanbanCard, Status } from "./types";

import {
  DndContext,
  useDraggable,
  useDroppable,
  DragEndEvent,
} from "@dnd-kit/core";

export default function Home() {
  const [cards, setCards] = useState<KanbanCard[]>([]);

  const fetchCards = async () => {
    const res = await fetch("/api/cards");
    const data: KanbanCard[] = await res.json();
    setCards(data);
  };

  useEffect(() => {
    fetchCards();
  }, []);

  const addCard = async (title: string, description: string) => {
    const res = await fetch("/api/cards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, status: "pending" }),
    });
    const newCard: KanbanCard = await res.json();
    setCards((prev) => [newCard, ...prev]);
  };

  const updateCard = async (card: KanbanCard) => {
    await fetch("/api/cards", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(card),
    });
    fetchCards();
  };

  const deleteCard = async (id: string) => {
    await fetch(`/api/cards?id=${id}`, { method: "DELETE" });
    setCards((prev) => prev.filter((c) => c._id !== id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const cardId = active.id as string;
    const newStatus = over.id as Status;

    const card = cards.find((c) => c._id === cardId);
    if (!card) return;

    const updated = { ...card, status: newStatus };
    updateCard(updated);
  };

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Kanban Board</h1>
        <AddCardForm onAdd={addCard} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          {(["pending", "in-progress", "completed"] as Status[]).map(
            (status) => (
              <Column
                key={status}
                status={status}
                cards={cards.filter((c) => c.status === status)}
                onDelete={deleteCard}
                onUpdate={updateCard}
              />
            )
          )}
        </div>
      </div>
    </DndContext>
  );
}

// =============================
// ADD CARD
// =============================
function AddCardForm({ onAdd }: any) {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");

  return (
    <div className="flex gap-2">
      <input
        className="border p-2"
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <input
        className="border p-2"
        placeholder="Description"
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
      />
      <button
        className="bg-blue-500 text-white px-4"
        onClick={() => {
          if (!title) return;
          onAdd(title, desc);
          setTitle("");
          setDesc("");
        }}
      >
        Add
      </button>
    </div>
  );
}

// =============================
// COLUMN
// =============================
function Column({ status, cards, onDelete, onUpdate }: any) {
  const { setNodeRef } = useDroppable({ id: status });

  return (
    <div ref={setNodeRef} className="bg-gray-100 p-4 rounded min-h-[200px]">
      <h2 className="font-semibold capitalize mb-2">{status}</h2>
      {cards.length === 0 && <p>No cards</p>}
      {cards.map((card: KanbanCard) => (
        <CardItem
          key={card._id}
          card={card}
          onDelete={onDelete}
          onUpdate={onUpdate}
        />
      ))}
    </div>
  );
}

// =============================
// CARD
// =============================
function CardItem({ card, onDelete, onUpdate }: any) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: card._id,
  });

  const style = {
    transform: transform
      ? `translate(${transform.x}px, ${transform.y}px)`
      : undefined,
  };

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(card.title);
  const [desc, setDesc] = useState(card.description);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white p-3 mb-2 rounded shadow"
    >

      <div
        {...listeners}
        {...attributes}
        className="cursor-grab text-xs text-gray-400 mb-1"
      >
        Drag
      </div>

      {editing ? (
        <>
          <input
            className="border p-1 w-full"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            className="border p-1 w-full mt-1"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
          />
          <button
            className="text-green-600"
            onClick={() => {
              onUpdate({ ...card, title, description: desc });
              setEditing(false);
            }}
          >
            Save
          </button>
        </>
      ) : (
        <>
          <h3 className="font-bold">{card.title}</h3>
          <p className="text-sm">{card.description}</p>

          <div className="flex gap-2 mt-2 text-sm">
            <button
              className="text-blue-600"
              onClick={() => setEditing(true)}
            >
              Edit
            </button>
            <button
              className="text-red-600"
              onClick={() => onDelete(card._id)}
            >
              Delete
            </button>
          </div>
        </>
      )}
    </div>
  );
}
