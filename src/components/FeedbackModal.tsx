import { useState } from "react";
import { X, Star, Eye, EyeOff, Send } from "lucide-react";

interface Props {
  sparName: string;
  onClose: () => void;
  onSubmit: (rating: number, comment: string | undefined, isAnonymous: boolean) => Promise<void>;
  isSubmitting?: boolean;
}

export function FeedbackModal({ sparName, onClose, onSubmit, isSubmitting }: Props) {
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const displayRating = hoverRating || rating;

  const getRatingLabel = (r: number) => {
    if (r === 0) return "Select a rating";
    if (r <= 2) return "Poor";
    if (r <= 4) return "Below Average";
    if (r <= 6) return "Average";
    if (r <= 8) return "Good";
    return "Excellent";
  };

  const handleSubmit = async () => {
    if (rating === 0) { setError("Please select a rating."); return; }
    setError(null);
    try {
      await onSubmit(rating, comment.trim() || undefined, isAnonymous);
    } catch (err: any) {
      setError(err?.message || "Failed to submit feedback.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="bg-linear-to-br from-primary-600 to-primary-500 px-6 py-5 text-white">
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-black text-lg">Rate Your Judge</h2>
            <button onClick={onClose} className="p-1.5 hover:bg-white/20 rounded-full transition-colors">
              <X size={18} />
            </button>
          </div>
          <p className="text-primary-100 text-xs font-medium line-clamp-1">{sparName}</p>
        </div>

        <div className="p-6 space-y-6">
          {/* Star Rating */}
          <div className="text-center space-y-3">
            <p className="text-xs font-bold text-primary-400/60 uppercase tracking-widest">Overall Rating</p>
            <div className="flex justify-center gap-2">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  onMouseEnter={() => setHoverRating(n)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(n)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    size={22}
                    className={`transition-colors ${n <= displayRating ? "text-yellow-400 fill-yellow-400" : "text-neutral-200"}`}
                  />
                </button>
              ))}
            </div>
            <div className="flex items-center justify-center gap-2">
              {rating > 0 && (
                <span className="text-3xl font-black text-primary-600">{rating}</span>
              )}
              <span className={`text-sm font-bold ${rating > 0 ? "text-primary-400" : "text-primary-400/40"}`}>
                {getRatingLabel(displayRating)}
              </span>
            </div>
          </div>

          {/* Comment */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-primary-400/60 uppercase tracking-widest">
              Comment <span className="font-normal normal-case">(optional)</span>
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={300}
              rows={3}
              placeholder="Share specific feedback about judging quality, clarity of reasoning, engagement..."
              className="w-full px-4 py-3 rounded-2xl border border-primary-400/10 bg-primary-50/30 text-primary-600 placeholder-primary-400/30 text-sm resize-none focus:outline-none focus:border-primary-300/40 focus:bg-white transition-colors"
            />
            <p className="text-right text-[10px] text-primary-400/40 font-medium">{comment.length}/300</p>
          </div>

          {/* Anonymous Toggle */}
          <button
            onClick={() => setIsAnonymous(!isAnonymous)}
            className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl border transition-all ${isAnonymous ? "bg-primary-50 border-primary-300/30 text-primary-600" : "bg-neutral-50 border-neutral-100 text-primary-400"}`}
          >
            <div className="flex items-center gap-3">
              {isAnonymous ? <EyeOff size={16} className="text-primary-300" /> : <Eye size={16} />}
              <div className="text-left">
                <p className="text-xs font-bold">Submit Anonymously</p>
                <p className="text-[10px] opacity-60">{isAnonymous ? "Judge will not see your name" : "Judge will see your name"}</p>
              </div>
            </div>
            <div className={`w-10 h-5 rounded-full transition-colors flex items-center px-0.5 ${isAnonymous ? "bg-primary-600 justify-end" : "bg-neutral-200 justify-start"}`}>
              <div className="w-4 h-4 bg-white rounded-full shadow-sm" />
            </div>
          </button>

          {error && (
            <p className="text-xs text-red-500 font-medium text-center bg-red-50 px-4 py-2.5 rounded-xl">{error}</p>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 py-3 rounded-2xl border border-primary-400/10 text-primary-400 text-sm font-bold hover:bg-primary-50 transition-colors">
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || rating === 0}
              className="flex-1 py-3 rounded-2xl bg-primary-600 text-white text-sm font-bold hover:bg-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 shadow-lg"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Submitting...</span>
              ) : (
                <><Send size={14} /> Submit Feedback</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
