import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Edit3, MessageSquareQuote, Plus, Save, Trash2, X } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { ColleagueFeedback } from "@shared/schema";

type FeedbackForm = {
  theme: string;
  relationship: string;
  context: string;
  content: string;
};

const emptyForm: FeedbackForm = { theme: "", relationship: "", context: "", content: "" };
const QUERY_KEY = ["/api/colleague-feedback"];
const inputClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm";

const toForm = (item: ColleagueFeedback): FeedbackForm => ({
  theme: item.theme,
  relationship: item.relationship,
  context: item.context ?? "",
  content: item.content,
});

const isFormValid = (form: FeedbackForm) =>
  Boolean(form.theme.trim() && form.relationship.trim() && form.content.trim());

function FeedbackFields({
  form,
  onChange,
}: {
  form: FeedbackForm;
  onChange: (form: FeedbackForm) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <input
          value={form.theme}
          onChange={(e) => onChange({ ...form, theme: e.target.value })}
          placeholder="Theme (e.g., Ownership)"
          className={inputClass}
        />
        <input
          value={form.relationship}
          onChange={(e) => onChange({ ...form, relationship: e.target.value })}
          placeholder="Relationship (e.g., Senior Frontend Engineer)"
          className={inputClass}
        />
        <input
          value={form.context}
          onChange={(e) => onChange({ ...form, context: e.target.value })}
          placeholder="Context (e.g., Same team)"
          className={inputClass}
        />
      </div>
      <textarea
        value={form.content}
        onChange={(e) => onChange({ ...form, content: e.target.value })}
        placeholder="Feedback (do not include names or confidential details)"
        className={`${inputClass} h-28 resize-none`}
      />
    </div>
  );
}

export default function TrainingColleagueFeedback() {
  const [newForm, setNewForm] = useState<FeedbackForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<FeedbackForm>(emptyForm);
  const { toast } = useToast();

  const feedbackQuery = useQuery<{ feedback: ColleagueFeedback[] }>({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/colleague-feedback");
      return response.json();
    },
  });
  const items = feedbackQuery.data?.feedback ?? [];

  const onError = (error: any) => {
    toast({
      title: "Request Failed",
      description: error.message || "Failed to save colleague feedback",
      variant: "destructive",
    });
  };

  const addMutation = useMutation({
    mutationFn: async (form: FeedbackForm) => {
      const response = await apiRequest("POST", "/api/colleague-feedback", {
        ...form,
        displayOrder: items.length ? Math.max(...items.map((item) => item.displayOrder)) + 1 : 0,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Feedback Added", description: "Colleague feedback has been added" });
      setNewForm(emptyForm);
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError,
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: FeedbackForm & { displayOrder: number } }) => {
      const response = await apiRequest("PUT", `/api/colleague-feedback/${id}`, data);
      return response.json();
    },
    onError,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/colleague-feedback/${id}`);
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Feedback Deleted", description: "Colleague feedback has been removed" });
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError,
  });

  const handleSaveEdit = (item: ColleagueFeedback) => {
    updateMutation.mutate(
      { id: item.id, data: { ...editForm, displayOrder: item.displayOrder } },
      {
        onSuccess: () => {
          toast({ title: "Feedback Updated", description: "Colleague feedback has been updated" });
          setEditingId(null);
          queryClient.invalidateQueries({ queryKey: QUERY_KEY });
        },
      },
    );
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const reordered = [...items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(index + direction, 0, moved);
    try {
      await Promise.all(
        reordered.map((item, order) =>
          item.displayOrder === order
            ? null
            : updateMutation.mutateAsync({ id: item.id, data: { ...toForm(item), displayOrder: order } }),
        ),
      );
    } finally {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    }
  };

  const handleDelete = (item: ColleagueFeedback) => {
    if (window.confirm(`Delete "${item.theme}" feedback from ${item.relationship}?`)) {
      deleteMutation.mutate(item.id);
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/50 p-4 sm:p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-1 flex items-center gap-2">
        <MessageSquareQuote className="w-5 h-5" />
        Colleague Feedback
      </h2>
      <p className="text-xs text-gray-500 mb-4">
        Shown anonymously below the introduction. Colleagues are identified only by their relationship to you.
      </p>

      <div className="space-y-3">
        {feedbackQuery.isLoading && <p className="text-sm text-gray-500">Loading...</p>}
        {!feedbackQuery.isLoading && items.length === 0 && (
          <p className="text-sm text-gray-500">No colleague feedback yet.</p>
        )}

        {items.map((item, index) => (
          <div key={item.id} className="border border-gray-200 rounded-lg p-3 bg-white">
            {editingId === item.id ? (
              <div className="space-y-3">
                <FeedbackFields form={editForm} onChange={setEditForm} />
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setEditingId(null)}
                    className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg flex items-center gap-1"
                  >
                    <X className="w-4 h-4" /> Cancel
                  </button>
                  <button
                    onClick={() => handleSaveEdit(item)}
                    disabled={!isFormValid(editForm) || updateMutation.isPending}
                    className="px-3 py-1.5 text-sm bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white rounded-lg flex items-center gap-1"
                  >
                    <Save className="w-4 h-4" /> Save
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-medium rounded-full">
                      {item.theme}
                    </span>
                    <span className="text-xs text-gray-600">
                      {item.relationship}
                      {item.context && ` · ${item.context}`}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{item.content}</p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => handleMove(index, -1)}
                    disabled={index === 0 || updateMutation.isPending}
                    aria-label="Move up"
                    className="p-1.5 text-gray-500 hover:bg-gray-100 rounded disabled:opacity-30"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleMove(index, 1)}
                    disabled={index === items.length - 1 || updateMutation.isPending}
                    aria-label="Move down"
                    className="p-1.5 text-gray-500 hover:bg-gray-100 rounded disabled:opacity-30"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setEditingId(item.id);
                      setEditForm(toForm(item));
                    }}
                    aria-label="Edit"
                    className="p-1.5 text-blue-500 hover:bg-blue-50 rounded"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(item)}
                    disabled={deleteMutation.isPending}
                    aria-label="Delete"
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}

        <div className="border border-dashed border-gray-300 rounded-lg p-3 space-y-3">
          <h3 className="text-sm font-medium text-gray-700">Add Feedback</h3>
          <FeedbackFields form={newForm} onChange={setNewForm} />
          <button
            onClick={() => addMutation.mutate(newForm)}
            disabled={!isFormValid(newForm) || addMutation.isPending}
            className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 disabled:from-gray-300 disabled:to-gray-300 text-white py-2 px-4 rounded-lg text-sm font-medium flex items-center justify-center gap-2 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4" />
            {addMutation.isPending ? "Adding..." : "Add Feedback"}
          </button>
        </div>
      </div>
    </div>
  );
}
