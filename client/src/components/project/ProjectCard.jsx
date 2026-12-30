import React from 'react';
import { Folder, Trash2, Edit3, Calendar, FileText } from 'lucide-react';

export default function ProjectCard({ project, onClick, onEdit, onDelete, viewMode = 'grid' }) {
  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  if (viewMode === 'list') {
    return (
      <div
        className="group relative bg-white border border-slate-200/90 rounded-xl pl-5 pr-4 py-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.06)] hover:shadow-[0_4px_12px_rgba(15,23,42,0.08)] hover:border-slate-300 transition-all duration-200 flex items-center justify-between gap-4 cursor-pointer overflow-hidden"
        onClick={onClick}
      >
        {/* Left color accent strip */}
        <span
          className="absolute left-0 top-0 bottom-0 w-1"
          style={{ backgroundColor: project.color }}
        />

        {/* Name & Description */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span
            className="h-2.5 w-2.5 rounded-full shrink-0"
            style={{ backgroundColor: project.color }}
          />
          <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-center sm:gap-3">
            <h3 className="font-semibold text-slate-800 group-hover:text-accent transition-colors duration-150 text-sm truncate shrink-0 sm:max-w-[240px]">
              {project.name}
            </h3>
            <p className="text-xs text-slate-500 truncate mt-0.5 sm:mt-0">
              {project.description || 'No description provided.'}
            </p>
          </div>
        </div>

        {/* Metadata & Actions */}
        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          <div className="hidden md:flex items-center gap-1.5 text-[11px] text-slate-500 font-medium bg-slate-50 border border-slate-200/70 rounded-md px-2 py-1">
            <FileText className="h-3.5 w-3.5 text-slate-400" />
            <span>{project.entryCount} {project.entryCount === 1 ? 'entry' : 'entries'}</span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-500 font-medium min-w-[92px] justify-end">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>{formatDate(project.lastUpdated)}</span>
          </div>

          <div
            className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 flex items-center gap-1 transition-opacity duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onEdit}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition duration-150 cursor-pointer"
              title="Edit Project"
            >
              <Edit3 className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={onDelete}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition duration-150 cursor-pointer"
              title="Delete Project"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="group relative bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_3px_rgba(15,23,42,0.06)] hover:shadow-[0_8px_20px_-6px_rgba(15,23,42,0.12)] hover:border-slate-300 transition-all duration-200 flex flex-col justify-between min-h-[164px] cursor-pointer overflow-hidden"
      onClick={onClick}
    >
      {/* Top color accent bar */}
      <div
        className="h-1 w-full shrink-0"
        style={{ backgroundColor: project.color }}
      />

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Header Indicator */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span 
                className="h-2.5 w-2.5 rounded-full shrink-0" 
                style={{ backgroundColor: project.color }}
              />
              <h3 className="font-semibold text-slate-800 group-hover:text-accent transition-colors duration-150 text-base line-clamp-1">
                {project.name}
              </h3>
            </div>
            
            {/* Action buttons (only show edit/delete triggers on card hover on desktop) */}
            <div className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 flex gap-1 transition-opacity duration-200 shrink-0" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={onEdit}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition duration-150 cursor-pointer"
                title="Edit Project"
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={onDelete}
                className="rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 transition duration-150 cursor-pointer"
                title="Delete Project"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Description */}
          <p className="mt-2 text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {project.description || 'No description provided.'}
          </p>
        </div>

        {/* Metadata Footer */}
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500 font-medium">
          <div className="flex items-center gap-1">
            <FileText className="h-3.5 w-3.5 text-slate-400" />
            <span>{project.entryCount} {project.entryCount === 1 ? 'entry' : 'entries'}</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>{formatDate(project.lastUpdated)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
