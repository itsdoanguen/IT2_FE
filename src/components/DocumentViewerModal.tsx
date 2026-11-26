import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import {
  X,
  Download,
  FileText,
  FileCode2,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Loader2,
  AlertTriangle,
  MessageSquareText,
  Search,
  ClipboardCheck,
} from 'lucide-react';
import { Regulation } from '../types';
import { regulationApi } from '../services/api';
import { renderSafeMarkdown, sanitizeHtml, cleanDisplayText } from '../utils/sanitize';
import { useModalDismiss } from '../hooks/useModalDismiss';
import {
  buildAiChatUrl,
  buildCatalogUrl,
  buildProcedureUrl,
  findRelatedProcedureId,
} from '../utils/crossTabLinks';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

const PDF_DOCUMENT_OPTIONS = {
  disableRange: true,
  disableStream: true,
};

interface Props {
  regulation: Regulation | null;
  onClose: () => void;
  highlightClause?: string;
  initialPage?: number;
}

export const DocumentViewerModal: React.FC<Props> = ({
  regulation,
  onClose,
  highlightClause,
  initialPage = 1,
}) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [viewMode, setViewMode] = useState<'pdf' | 'text'>('pdf');
  const [useNativePdfFrame, setUseNativePdfFrame] = useState<boolean>(false);
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(initialPage || 1);
  const [scale, setScale] = useState<number>(1.05);
  const [pdfError, setPdfError] = useState<boolean>(false);

  const { backdropProps } = useModalDismiss(Boolean(regulation), onClose);

  // When opened from a chat citation (id may be 0/synthetic), resolve the real regulation by documentNumber.
  const needsLookup = Boolean(regulation && (!regulation.id || regulation.id <= 0) && regulation.documentNumber);
  const { data: resolvedReg } = useQuery({
    queryKey: ['regulation-by-number', regulation?.documentNumber],
    queryFn: () => regulationApi.getByNumber(regulation!.documentNumber),
    enabled: needsLookup,
    retry: false,
  });

  const activeReg = resolvedReg ?? regulation;
  const activeId = activeReg && activeReg.id > 0 ? activeReg.id : null;

  const { data: contentData, isLoading: contentLoading } = useQuery({
    queryKey: ['regulation-content', activeId],
    queryFn: () => regulationApi.getContent(activeId!),
    enabled: Boolean(activeId),
    retry: false,
  });

  useEffect(() => {
    const hasPdfSource = Boolean(
      (activeReg?.id && activeReg.id > 0) || activeReg?.pdfUrl,
    );
    setPageNumber(initialPage && initialPage > 0 ? initialPage : 1);
    setNumPages(0);
    setPdfError(false);
    setUseNativePdfFrame(false);
    setViewMode(hasPdfSource ? 'pdf' : 'text');
  }, [regulation?.documentNumber, regulation?.id, activeReg?.id, activeReg?.pdfUrl, initialPage]);

  if (!regulation || !activeReg) return null;

  const pdfStreamUrl = activeId ? regulationApi.getPdfUrl(activeId) : activeReg.pdfUrl;
  const externalPdfUrl = activeReg.pdfUrl || pdfStreamUrl;
  const relatedProcedureId = findRelatedProcedureId(activeReg);

  const renderedHtml = (() => {
    if (contentData?.contentHtml) {
      return sanitizeHtml(contentData.contentHtml);
    }
    if (contentData?.markdown) {
      return renderSafeMarkdown(contentData.markdown, highlightClause);
    }
    if (activeReg.contentHtml) {
      return sanitizeHtml(activeReg.contentHtml);
    }
    return '';
  })();

  const handleAskAboutDoc = () => {
    const docNum = activeReg.documentNumber;
    const title = cleanDisplayText(activeReg.title);
    const clauseNote = highlightClause ? ` (đặc biệt nội dung ${highlightClause})` : '';
    const question = `Tóm tắt các quy định quan trọng và điều kiện áp dụng cho sinh viên trong văn bản ${docNum}${title ? ` — "${title}"` : ''}${clauseNote}.`;
    onClose();
    navigate(buildAiChatUrl({ q: question, doc: docNum, autoSend: true }));
  };

  const handleOpenInCatalog = () => {
    const docNum = activeReg.documentNumber;
    onClose();
    navigate(buildCatalogUrl({ q: docNum }));
  };

  const handleOpenProcedure = () => {
    if (!relatedProcedureId) return;
    onClose();
    navigate(buildProcedureUrl(relatedProcedureId));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="doc-viewer-title"
      {...backdropProps}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/55 backdrop-blur-[2px]"
    >
      <div className="bg-white rounded-lg shadow-popover max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-dut-outline-variant animate-modal-in">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 bg-dut-surface-container-low border-b border-dut-outline-variant">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="p-2 bg-dut-50 border border-dut-200/80 rounded-md text-dut-800 shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold font-mono tabular-nums px-2 py-0.5 rounded bg-white border border-dut-outline-variant text-dut-800">
                  {activeReg.documentNumber}
                </span>
                {activeReg.status && (
                  <span className="dut-badge bg-emerald-50 text-emerald-800 border-emerald-200">
                    {activeReg.status}
                  </span>
                )}
              </div>
              <h2
                id="doc-viewer-title"
                className="text-sm sm:text-[15px] font-bold tracking-[-0.01em] text-slate-900 line-clamp-1 mt-0.5"
              >
                {cleanDisplayText(activeReg.title)}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex rounded-md bg-white border border-dut-outline-variant p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setViewMode('pdf')}
                disabled={!pdfStreamUrl}
                className={`px-2.5 py-1 rounded font-semibold flex items-center gap-1 transition-colors disabled:opacity-40 ${
                  viewMode === 'pdf'
                    ? 'bg-dut-800 text-white'
                    : 'text-slate-600 hover:bg-dut-surface-container-low hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>PDF gốc</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('text')}
                className={`px-2.5 py-1 rounded font-semibold flex items-center gap-1 transition-colors ${
                  viewMode === 'text'
                    ? 'bg-dut-800 text-white'
                    : 'text-slate-600 hover:bg-dut-surface-container-low hover:text-slate-900'
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5" />
                <span>Tóm tắt &amp; Số hóa</span>
              </button>
            </div>

            {externalPdfUrl && (
              <a
                href={pdfStreamUrl || externalPdfUrl}
                target="_blank"
                rel="noreferrer"
                className="dut-btn-primary px-3 py-1.5 text-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Tải PDF</span>
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng trình đọc (Esc)"
              title="Đóng (Esc)"
              className="p-1.5 rounded-md hover:bg-dut-surface-container text-slate-500 hover:text-slate-900 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Highlight Notice */}
        {highlightClause && (
          <div className="bg-amber-50 border-b border-amber-200 px-5 py-2 text-xs text-amber-950 flex items-center justify-between gap-2">
            <span>
              Đang đối chiếu trích dẫn: <strong>{highlightClause}</strong>
            </span>
            {initialPage > 1 && (
              <span className="font-mono font-semibold tabular-nums">
                Trang tham chiếu: {initialPage}
              </span>
            )}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto bg-dut-surface">
          {viewMode === 'text' ? (
            <div className="p-5 sm:p-8 space-y-5 text-sm text-slate-800 leading-relaxed bg-white min-h-full max-w-4xl mx-auto border-x border-dut-outline-variant/60">
              <div className="text-center pb-4 border-b border-dut-outline-variant">
                <p className="font-semibold uppercase tracking-wider text-xs text-slate-500">
                  {activeReg.issuer || 'Trường Đại học Bách khoa – ĐHĐN'}
                </p>
                <h3 className="text-base sm:text-lg font-bold text-dut-800 font-mono tabular-nums mt-1">
                  Số hiệu: {activeReg.documentNumber}
                </h3>
                <p className="text-xs text-slate-500 mt-1 tabular-nums">
                  Ban hành ngày: {activeReg.issuedDate || 'Đang cập nhật'}
                </p>
              </div>

              {(activeReg.summary || activeReg.matchedExcerpt) && (
                <div className="bg-dut-surface-container-low p-4 rounded-md border border-dut-outline-variant space-y-1.5">
                  <h4 className="font-bold text-[11px] uppercase tracking-wider text-dut-800">
                    {activeReg.matchedExcerpt ? 'Nội dung liên quan được trích xuất' : 'Trích yếu văn bản'}
                  </h4>
                  <p className="text-slate-700 text-[13px] sm:text-sm leading-relaxed">
                    {cleanDisplayText(activeReg.matchedExcerpt || activeReg.summary || activeReg.title)}
                  </p>
                </div>
              )}

              {contentLoading ? (
                <div className="flex items-center justify-center py-12 text-xs text-slate-500 gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-dut-800" />
                  <span>Đang tải toàn văn bản số hóa...</span>
                </div>
              ) : renderedHtml ? (
                <div
                  className="legal-prose max-w-none"
                  dangerouslySetInnerHTML={{ __html: renderedHtml }}
                />
              ) : (
                <div className="p-5 rounded-md border border-dashed border-dut-outline-variant text-xs text-slate-600 text-center space-y-2">
                  <p>Chưa có bản text số hóa cục bộ cho văn bản này.</p>
                  {pdfStreamUrl && (
                    <button
                      type="button"
                      onClick={() => setViewMode('pdf')}
                      className="text-dut-800 font-semibold hover:underline"
                    >
                      Chuyển sang tab PDF gốc để xem trực tiếp
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 flex flex-col items-center space-y-3">
              {/* PDF Toolbar */}
              <div className="flex flex-wrap items-center justify-center gap-2 bg-white px-3.5 py-1.5 rounded-md border border-dut-outline-variant shadow-card text-xs tabular-nums">
                <button
                  type="button"
                  onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
                  disabled={pageNumber <= 1}
                  className="p-1.5 rounded hover:bg-dut-surface-container-low disabled:opacity-40 transition-colors"
                  aria-label="Trang trước"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-semibold text-slate-700 min-w-[90px] text-center">
                  Trang {pageNumber} / {numPages || '?'}
                </span>
                <button
                  type="button"
                  onClick={() => setPageNumber((p) => (numPages ? Math.min(numPages, p + 1) : p + 1))}
                  disabled={Boolean(numPages && pageNumber >= numPages)}
                  className="p-1.5 rounded hover:bg-dut-surface-container-low disabled:opacity-40 transition-colors"
                  aria-label="Trang sau"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <div className="w-px h-4 bg-dut-outline-variant mx-1" />
                <button
                  type="button"
                  onClick={() => setScale((s) => Math.max(0.6, Number((s - 0.15).toFixed(2))))}
                  className="p-1.5 rounded hover:bg-dut-surface-container-low transition-colors"
                  aria-label="Thu nhỏ"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="font-mono text-slate-600 min-w-[42px] text-center">
                  {Math.round(scale * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setScale((s) => Math.min(2.0, Number((s + 0.15).toFixed(2))))}
                  className="p-1.5 rounded hover:bg-dut-surface-container-low transition-colors"
                  aria-label="Phóng to"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
              </div>

              {pdfStreamUrl && useNativePdfFrame ? (
                <div className="w-full max-w-4xl h-[68vh] bg-white rounded-md border border-dut-outline-variant overflow-hidden shadow-card">
                  <iframe
                    src={pdfStreamUrl}
                    title={`PDF ${activeReg.documentNumber}`}
                    className="w-full h-full border-0"
                  />
                </div>
              ) : pdfStreamUrl && !pdfError ? (
                <div className="bg-white p-2 rounded-md shadow-card border border-dut-outline-variant overflow-x-auto max-w-full">
                  <Document
                    file={pdfStreamUrl}
                    options={PDF_DOCUMENT_OPTIONS}
                    onLoadSuccess={({ numPages: total }) => {
                      setNumPages(total);
                      setPdfError(false);
                      if (pageNumber > total) setPageNumber(1);
                    }}
                    onLoadError={() => setPdfError(true)}
                    loading={
                      <div className="flex items-center gap-2 py-16 px-8 text-xs text-slate-500">
                        <Loader2 className="w-4 h-4 animate-spin text-dut-800" />
                        <span>Đang tải file PDF gốc...</span>
                      </div>
                    }
                  >
                    <Page pageNumber={pageNumber} scale={scale} />
                  </Document>
                </div>
              ) : (
                <div className="bg-white border border-amber-200 rounded-lg p-6 text-center max-w-md space-y-3 shadow-card">
                  <AlertTriangle className="w-7 h-7 text-amber-600 mx-auto" />
                  <p className="text-[13px] text-slate-700 font-medium">
                    Không thể hiển thị trực tiếp PDF qua trình đọc nhúng (tệp nguồn chậm hoặc đang đồng bộ).
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {pdfStreamUrl && (
                      <button
                        type="button"
                        onClick={() => setUseNativePdfFrame(true)}
                        className="dut-btn-primary px-3 py-1.5 text-xs"
                      >
                        Mở trình xem PDF trình duyệt
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setViewMode('text')}
                      className="dut-btn-secondary px-3 py-1.5 text-xs"
                    >
                      Xem bản tóm tắt &amp; số hóa
                    </button>
                    {externalPdfUrl && (
                      <a
                        href={externalPdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="dut-btn-secondary px-3 py-1.5 text-xs"
                      >
                        Mở link gốc DUT
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer with Cross-Tab Actions */}
        <div className="px-4 sm:px-5 py-3 bg-dut-surface-container-low border-t border-dut-outline-variant flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {pathname !== '/ai-chat' && (
              <button
                type="button"
                onClick={handleAskAboutDoc}
                className="dut-btn-subtle px-3 py-1.5 text-xs"
              >
                <MessageSquareText className="w-3.5 h-3.5" />
                <span>Hỏi về văn bản này</span>
              </button>
            )}
            {pathname !== '/' && activeReg.documentNumber && (
              <button
                type="button"
                onClick={handleOpenInCatalog}
                className="dut-btn-secondary px-3 py-1.5 text-xs"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Mở trong Tra cứu</span>
              </button>
            )}
            {relatedProcedureId && pathname !== '/procedure' && (
              <button
                type="button"
                onClick={handleOpenProcedure}
                className="dut-btn-secondary px-3 py-1.5 text-xs"
              >
                <ClipboardCheck className="w-3.5 h-3.5" />
                <span>Xem thủ tục liên quan</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            <span className="hidden sm:inline text-[11.5px] text-slate-400">
              Nhấn Esc hoặc bấm ra ngoài để đóng
            </span>
            <button
              type="button"
              onClick={onClose}
              className="dut-btn-primary px-4 py-1.5 text-xs"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
