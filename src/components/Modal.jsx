import { X } from "lucide-react";

export default function Modal({ title, onClose, children }) {
  return (
    <div className="sr-modal-backdrop" onClick={onClose}>
      <div className="sr-modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="sr-modal-head">
          <span>{title}</span>
          <button onClick={onClose} className="sr-icon-btn"><X size={20}/></button>
        </div>
        {children}
      </div>
    </div>
  );
}
