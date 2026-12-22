import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

const API_URL = "/api/ideas";
const STORAGE_KEY = "suitmedia-ideas-preferences";

function readInitialState() {
  const params = new URLSearchParams(window.location.search);
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    saved = {};
  }

  const pageFromUrl = Number(params.get("page"));
  const sizeFromUrl = Number(params.get("size"));
  const sortFromUrl = params.get("sort");

  return {
    page: pageFromUrl > 0 ? pageFromUrl : Number(saved.page) || 1,
    pageSize: [10, 20, 50].includes(sizeFromUrl) ? sizeFromUrl : ([10, 20, 50].includes(Number(saved.pageSize)) ? Number(saved.pageSize) : 10),
    sort: ["newest", "oldest"].includes(sortFromUrl) ? sortFromUrl : (saved.sort === "oldest" ? "oldest" : "newest")
  };
}

function getItems(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  return [];
}

function getMeta(payload, itemCount, page, pageSize) {
  const meta = payload?.meta || payload?.data?.meta || {};
  const total = Number(meta.total ?? payload?.total ?? itemCount);
  const lastPage = Number(meta.last_page ?? meta.lastPage ?? Math.max(1, Math.ceil(total / pageSize)));
  const currentPage = Number(meta.current_page ?? meta.currentPage ?? page);
  return { total, lastPage, currentPage };
}

function getField(item, field) {
  return item?.[field] ?? item?.attributes?.[field] ?? "";
}

function formatDate(value) {
  if (!value) return "Tanggal tidak tersedia";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Tanggal tidak tersedia";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  }).format(date);
}

function Header() {
  const [visible, setVisible] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let previousY = window.scrollY;
    const onScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 30);
      if (currentY < 80 || currentY < previousY - 3) setVisible(true);
      else if (currentY > previousY + 3) setVisible(false);
      previousY = currentY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`site-header ${visible ? "is-visible" : "is-hidden"} ${scrolled ? "is-scrolled" : ""}`}>
      <div className="header-inner">
        <a className="brand" href="#" aria-label="Suitmedia home">
          <span className="brand-mark">s</span><span className="brand-name">suitmedia</span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          {["Work", "About", "Services", "Ideas", "Careers", "Contact"].map((item) => (
            <a key={item} href="#" className={item === "Ideas" ? "active" : ""}>{item}</a>
          ))}
        </nav>
      </div>
    </header>
  );
}

function Banner() {
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    const onScroll = () => setOffset(Math.min(window.scrollY * 0.22, 100));
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section className="hero">
      <div className="hero-image" style={{ transform: `translateY(${offset}px)` }} />
      <div className="hero-shade" />
      <div className="hero-copy">
        <h1>Ideas</h1>
        <p>Where all great things begin</p>
      </div>
    </section>
  );
}

function PostCard({ item }) {
  const title = getField(item, "title") || "Untitled idea";
  const date = getField(item, "published_at");
  const image = getField(item, "medium_image") || getField(item, "small_image");
  const fallback = "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=80";

  return (
    <article className="post-card">
      <div className="thumbnail">
        <img
          src={image || fallback}
          alt={title}
          loading="lazy"
          decoding="async"
          onError={(event) => {
            if (event.currentTarget.src !== fallback) event.currentTarget.src = fallback;
          }}
        />
      </div>
      <div className="post-content">
        <time dateTime={date || undefined}>{formatDate(date)}</time>
        <h2 title={title}>{title}</h2>
      </div>
    </article>
  );
}

function Pagination({ page, lastPage, onPageChange }) {
  const pages = useMemo(() => {
    const start = Math.max(1, Math.min(page - 2, lastPage - 4));
    const end = Math.min(lastPage, start + 4);
    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
  }, [page, lastPage]);

  return (
    <nav className="pagination" aria-label="Pagination">
      <button aria-label="First page" disabled={page <= 1} onClick={() => onPageChange(1)}><ChevronsLeft size={17} /></button>
      <button aria-label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)}><ChevronLeft size={17} /></button>
      {pages.map((number) => (
        <button key={number} className={number === page ? "selected" : ""} aria-current={number === page ? "page" : undefined} onClick={() => onPageChange(number)}>{number}</button>
      ))}
      <button aria-label="Next page" disabled={page >= lastPage} onClick={() => onPageChange(page + 1)}><ChevronRight size={17} /></button>
      <button aria-label="Last page" disabled={page >= lastPage} onClick={() => onPageChange(lastPage)}><ChevronsRight size={17} /></button>
    </nav>
  );
}

export default function App() {
  const initial = useMemo(readInitialState, []);
  const [page, setPage] = useState(initial.page);
  const [pageSize, setPageSize] = useState(initial.pageSize);
  const [sort, setSort] = useState(initial.sort);
  const [posts, setPosts] = useState([]);
  const [meta, setMeta] = useState({ total: 0, lastPage: 1, currentPage: initial.page });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("size", String(pageSize));
    params.set("sort", sort);
    window.history.replaceState({}, "", `${window.location.pathname}?${params.toString()}`);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ page, pageSize, sort }));
  }, [page, pageSize, sort]);

  const fetchPosts = useCallback(async (signal) => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    params.set("page[number]", String(page));
    params.set("page[size]", String(pageSize));
    params.append("append[]", "small_image");
    params.append("append[]", "medium_image");
    params.set("sort", sort === "newest" ? "-published_at" : "published_at");

    try {
      const response = await fetch(`${API_URL}?${params.toString()}`, {
        headers: { Accept: "application/json" },
        signal
      });
      if (!response.ok) throw new Error(`API merespons dengan status ${response.status}`);
      const payload = await response.json();
      const items = getItems(payload);
      setPosts(items);
      setMeta(getMeta(payload, items.length, page, pageSize));
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(`${err.message}. Periksa koneksi internet atau konfigurasi proxy API.`);
        setPosts([]);
      }
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [page, pageSize, sort]);

  useEffect(() => {
    const controller = new AbortController();
    fetchPosts(controller.signal);
    return () => controller.abort();
  }, [fetchPosts]);

  const changePage = (nextPage) => {
    setPage(Math.max(1, Math.min(nextPage, meta.lastPage)));
    window.scrollTo({ top: 520, behavior: "smooth" });
  };

  const from = meta.total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, meta.total);

  return (
    <>
      <Header />
      <main>
        <Banner />
        <section className="content-wrap" aria-label="Ideas posts">
          <div className="toolbar">
            <p className="result-count">Showing <strong>{from}–{to}</strong> of <strong>{meta.total}</strong></p>
            <div className="filters">
              <label>
                <span>Show per page</span>
                <span className="select-wrap">
                  <select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                  </select>
                  <ChevronDown size={15} />
                </span>
              </label>
              <label>
                <span>Sort by</span>
                <span className="select-wrap sort-select">
                  <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }}>
                    <option value="newest">Newest</option>
                    <option value="oldest">Oldest</option>
                  </select>
                  <ChevronDown size={15} />
                </span>
              </label>
            </div>
          </div>

          {error && <div className="error-message" role="alert">{error} <button onClick={() => fetchPosts(new AbortController().signal)}>Coba lagi</button></div>}

          {loading ? (
            <div className="post-grid">
              {Array.from({ length: pageSize > 10 ? 10 : pageSize }, (_, index) => <div className="skeleton-card" key={index}><div /><span /><i /></div>)}
            </div>
          ) : posts.length > 0 ? (
            <div className="post-grid">
              {posts.map((post, index) => <PostCard key={post.id ?? post.slug ?? `${page}-${index}`} item={post} />)}
            </div>
          ) : !error ? (
            <div className="empty-state">Belum ada ide yang dapat ditampilkan.</div>
          ) : null}

          {!loading && meta.lastPage > 1 && (
            <Pagination page={page} lastPage={meta.lastPage} onPageChange={changePage} />
          )}
        </section>
      </main>
      <footer className="footer"><span>© {new Date().getFullYear()} Suitmedia — Ideas</span><a href="#top" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Back to top ↑</a></footer>
    </>
  );
}