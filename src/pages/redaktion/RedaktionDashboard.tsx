import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileEdit, Plus, Globe, Eye, Send, Image,
  Tag, Clock, CheckCircle, FileText, Megaphone,
  ChevronRight, Search, ExternalLink,
} from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { MOCK_ARTICLES } from '../../data/mockData';
import type { Article } from '../../types';

const STATUS_CONFIG = {
  draft: { label: 'Entwurf', badgeClass: 'badge-gray', icon: <Clock size={11} /> },
  review: { label: 'Zur Überprüfung', badgeClass: 'badge-yellow', icon: <Eye size={11} /> },
  published: { label: 'Veröffentlicht', badgeClass: 'badge-green', icon: <CheckCircle size={11} /> },
};

function ArticleEditor({ article, onClose }: { article: Article | null; onClose: () => void }) {
  const [title, setTitle] = useState(article?.title || '');
  const [content, setContent] = useState(article?.content || '');
  const [excerpt, setExcerpt] = useState(article?.excerpt || '');
  const [metaDesc, setMetaDesc] = useState(article?.metaDescription || '');

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: 'var(--bg-base)',
        display: 'flex', flexDirection: 'column',
        top: 'var(--topbar-height)',
        left: 'var(--sidebar-width)',
      }}
    >
      {/* Editor Topbar */}
      <div style={{
        padding: '12px 24px',
        borderBottom: '1px solid var(--border-color)',
        background: 'var(--bg-surface)',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}>
        <button className="btn btn-ghost btn-sm" onClick={onClose}>← Zurück</button>
        <div style={{ flex: 1, fontWeight: 700, fontSize: 'var(--font-size-base)' }}>
          {article ? 'Artikel bearbeiten' : 'Neuer Artikel'}
        </div>
        <div className="flex gap-2">
          <button className="btn btn-secondary btn-sm" id="save-draft-btn">
            <Clock size={14} /> Entwurf speichern
          </button>
          <button className="btn btn-ghost btn-sm" id="preview-btn">
            <Eye size={14} /> Vorschau
          </button>
          <button className="btn btn-primary btn-sm" id="publish-btn">
            <Send size={14} /> Veröffentlichen
          </button>
        </div>
      </div>

      {/* Editor Body */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Main Editor */}
        <div style={{ flex: 1, padding: '32px 48px', overflowY: 'auto', maxWidth: 800. }}>
          <input
            type="text"
            placeholder="Titel des Artikels..."
            value={title}
            onChange={e => setTitle(e.target.value)}
            id="article-title"
            style={{
              width: '100%',
              fontSize: '2rem',
              fontWeight: 800,
              border: 'none',
              background: 'transparent',
              color: 'var(--text-primary)',
              outline: 'none',
              marginBottom: 16,
              fontFamily: 'var(--font-sans)',
            }}
          />
          <textarea
            placeholder="Kurzbeschreibung / Teaser..."
            value={excerpt}
            onChange={e => setExcerpt(e.target.value)}
            id="article-excerpt"
            style={{
              width: '100%', border: 'none', background: 'transparent',
              color: 'var(--text-secondary)', outline: 'none',
              fontFamily: 'var(--font-sans)', fontSize: '1.1rem',
              resize: 'none', marginBottom: 24, lineHeight: 1.6,
            }}
            rows={2}
          />
          <div style={{ height: 1, background: 'var(--border-color)', marginBottom: 24 }} />
          <textarea
            placeholder="Artikelinhalt (HTML/Markdown)..."
            value={content}
            onChange={e => setContent(e.target.value)}
            id="article-content"
            style={{
              width: '100%', border: 'none', background: 'transparent',
              color: 'var(--text-primary)', outline: 'none',
              fontFamily: 'var(--font-sans)', fontSize: '1rem',
              resize: 'none', minHeight: 400, lineHeight: 1.8,
            }}
            rows={20}
          />
        </div>

        {/* Sidebar */}
        <div style={{
          width: 280, borderLeft: '1px solid var(--border-color)',
          background: 'var(--bg-surface)', padding: 20, overflowY: 'auto',
          display: 'flex', flexDirection: 'column', gap: 16,
        }}>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select className="form-input" id="article-status">
              <option value="draft">Entwurf</option>
              <option value="review">Zur Überprüfung</option>
              <option value="published">Veröffentlicht</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">URL Slug</label>
            <input type="text" className="form-input" id="article-slug"
              defaultValue={title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}
              placeholder="mein-artikel-titel" />
          </div>
          <div className="form-group">
            <label className="form-label">Cover-Bild URL</label>
            <div className="flex gap-2">
              <input type="text" className="form-input flex-1" id="article-cover" placeholder="https://..." />
              <button className="btn btn-secondary btn-icon" title="Bild hochladen"><Image size={16} /></button>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Tags</label>
            <input type="text" className="form-input" id="article-tags" placeholder="Tag1, Tag2, ..." />
          </div>
          <div style={{ height: 1, background: 'var(--border-color)' }} />
          <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', marginBottom: 4 }}>SEO</div>
          <div className="form-group">
            <label className="form-label">Meta Title</label>
            <input type="text" className="form-input" id="article-meta-title" defaultValue={title} />
          </div>
          <div className="form-group">
            <label className="form-label">Meta Description</label>
            <textarea className="form-input" id="article-meta-desc" rows={3} value={metaDesc} onChange={e => setMetaDesc(e.target.value)} />
            <div style={{ fontSize: 11, color: metaDesc.length > 160 ? 'var(--color-danger)' : 'var(--text-muted)', marginTop: 2 }}>
              {metaDesc.length}/160 Zeichen
            </div>
          </div>
          <div style={{ height: 1, background: 'var(--border-color)' }} />
          {/* Google Ads */}
          <div>
            <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', marginBottom: 8 }}>🎯 Google Ad Grants</div>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', marginBottom: 10 }}>
              Direkt über Google Ads (Non-Profit) Werbung schalten
            </p>
            <a
              href="https://adgrants.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm flex items-center gap-2"
              id="google-ads-btn"
            >
              <ExternalLink size={13} />
              Google Ads öffnen
            </a>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function RedaktionDashboard() {
  const [articles, _setArticles] = useState<Article[]>(MOCK_ARTICLES);
  const [search, setSearch] = useState('');
  const [editingArticle, setEditingArticle] = useState<Article | null | undefined>(undefined);

  const filtered = articles.filter(a =>
    !search ||
    a.title.toLowerCase().includes(search.toLowerCase()) ||
    a.excerpt.toLowerCase().includes(search.toLowerCase())
  );

  if (editingArticle !== undefined) {
    return <ArticleEditor article={editingArticle} onClose={() => setEditingArticle(undefined)} />;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="page-title">Website-Redaktion</h2>
            <p className="page-subtitle">Artikel erstellen, bearbeiten und veröffentlichen</p>
          </div>
          <div className="flex gap-2">
            <a href="https://adgrants.google.com" target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm" id="quick-ads-btn">
              <Megaphone size={15} />
              Google Ad Grants
            </a>
            <button className="btn btn-primary btn-sm" onClick={() => setEditingArticle(null)} id="new-article-btn">
              <Plus size={16} />
              Neuer Artikel
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid-4 mb-6">
        {[
          { icon: <FileText size={18} />, iconClass: 'stat-icon-blue', value: articles.length, label: 'Artikel gesamt' },
          { icon: <CheckCircle size={18} />, iconClass: 'stat-icon-green', value: articles.filter(a => a.status === 'published').length, label: 'Veröffentlicht' },
          { icon: <Clock size={18} />, iconClass: 'stat-icon-yellow', value: articles.filter(a => a.status === 'draft').length, label: 'Entwürfe' },
          { icon: <Globe size={18} />, iconClass: 'stat-icon-purple', value: 1420, label: 'Seitenaufrufe (Monat)' },
        ].map((s, i) => (
          <motion.div key={i} className="stat-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <div className={`stat-icon ${s.iconClass}`}>{s.icon}</div>
            <div>
              <div className="stat-value">{s.value.toLocaleString('de-DE')}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Search */}
      <div className="card mb-6">
        <div className="search-wrapper">
          <Search size={16} className="search-icon" />
          <input type="search" placeholder="Artikel suchen..."
            className="search-input" value={search} onChange={e => setSearch(e.target.value)} id="article-search" />
        </div>
      </div>

      {/* Articles List */}
      <div className="flex-col gap-4">
        {filtered.map(article => {
          const statusCfg = STATUS_CONFIG[article.status];
          return (
            <motion.div
              key={article.id}
              className="card"
              style={{ cursor: 'pointer' }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -2, boxShadow: 'var(--shadow)' }}
              onClick={() => setEditingArticle(article)}
            >
              <div className="flex items-start gap-4">
                <div style={{
                  width: 80, height: 60, borderRadius: 8,
                  background: 'var(--color-primary-muted)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <FileEdit size={24} style={{ color: 'var(--color-primary)', opacity: 0.5 }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-bold text-base" style={{ lineHeight: 1.3 }}>{article.title}</h3>
                    <span className={`badge ${statusCfg.badgeClass}`} style={{ flexShrink: 0 }}>
                      {statusCfg.icon} {statusCfg.label}
                    </span>
                  </div>
                  <p className="text-sm text-secondary" style={{ lineHeight: 1.5, margin: 0 }}>{article.excerpt}</p>
                  <div className="flex items-center gap-3 mt-3 text-xs text-muted">
                    <span>{article.author}</span>
                    <span>·</span>
                    <span>{format(new Date(article.updatedAt), 'dd.MM.yyyy', { locale: de })}</span>
                    {article.tags && article.tags.length > 0 && (
                      <>
                        <span>·</span>
                        {article.tags.map(tag => (
                          <span key={tag} className="tag"><Tag size={10} />{tag}</span>
                        ))}
                      </>
                    )}
                  </div>
                </div>
                <button className="btn btn-ghost btn-icon" onClick={e => { e.stopPropagation(); setEditingArticle(article); }}
                  title="Bearbeiten">
                  <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
