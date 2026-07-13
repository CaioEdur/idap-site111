import { useEffect, useRef } from "react";
import type { Editor } from "grapesjs";
import { getToken } from "../services/api";
import { registerIdapBlocks } from "../blocks/idapBlocks";

type Props = {
  initialJson?: string;
  onReady?: (editor: Editor) => void;
};

export function GrapesEditor({ initialJson, onReady }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<Editor | null>(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    let destroyed = false;
    let editor: Editor | null = null;

    async function init() {
      const [{ default: grapesjs }, { default: pluginBasic }, { default: pluginForms }, { default: presetWebpage }] =
        await Promise.all([
          import("grapesjs"),
          import("grapesjs-blocks-basic"),
          import("grapesjs-plugin-forms"),
          import("grapesjs-preset-webpage"),
        ]);

      await import("grapesjs/dist/css/grapes.min.css");

      if (destroyed || !containerRef.current) return;

      editor = grapesjs.init({
        container: containerRef.current,
        height: "100%",
        width: "auto",
        fromElement: false,
        storageManager: false,
        noticeOnUnload: false,
        plugins: [pluginBasic, pluginForms, presetWebpage],
        pluginsOpts: {
          "grapesjs-blocks-basic": {},
          "grapesjs-plugin-forms": {},
          "grapesjs-preset-webpage": {
            blocks: ["link-block", "quote", "text-basic"],
            modalImportTitle: "Importar",
            modalImportLabel: "<div>Cole HTML/CSS</div>",
            modalImportContent: (ed: Editor) =>
              `${ed.getHtml()}<style>${ed.getCss() || ""}</style>`,
          },
        },
        canvas: {
          styles: [
            "https://fonts.googleapis.com/css2?family=EB+Garamond:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap",
            "/css/tokens.css",
            "/css/base.css",
            "/css/components.css",
          ],
        },
        deviceManager: {
          devices: [
            { name: "Desktop", width: "" },
            { name: "Tablet", width: "768px", widthMedia: "992px" },
            { name: "Mobile", width: "375px", widthMedia: "480px" },
          ],
        },
        assetManager: {
          upload: false,
          uploadFile: async (ev: DragEvent) => {
            const files = ev.dataTransfer?.files || (ev.target as HTMLInputElement)?.files;
            if (!files?.length) return;
            const token = getToken();
            for (const file of Array.from(files)) {
              const form = new FormData();
              form.append("file", file);
              form.append("folder", "/");
              const res = await fetch("/api/cms/assets/upload", {
                method: "POST",
                headers: token ? { Authorization: `Bearer ${token}` } : {},
                body: form,
                credentials: "include",
              });
              const data = await res.json();
              if (data.asset) {
                editor?.AssetManager.add({
                  src: data.asset.path,
                  name: data.asset.originalName,
                  type: data.asset.mimeType.startsWith("video/") ? "video" : "image",
                });
              }
            }
          },
        },
      });

      registerIdapBlocks(editor);

      // Load existing assets into Asset Manager
      try {
        const token = getToken();
        const res = await fetch("/api/cms/assets", {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          credentials: "include",
        });
        const data = await res.json();
        if (Array.isArray(data.assets)) {
          for (const a of data.assets) {
            editor.AssetManager.add({
              src: a.path,
              name: a.originalName,
              type: a.mimeType.startsWith("video/") ? "video" : "image",
            });
          }
        }
      } catch {
        /* ignore */
      }

      if (initialJson && initialJson !== "{}") {
        try {
          editor.loadProjectData(JSON.parse(initialJson));
        } catch {
          /* empty project */
        }
      }

      editorRef.current = editor;
      onReadyRef.current?.(editor);
    }

    void init();

    return () => {
      destroyed = true;
      editor?.destroy();
      editorRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- init once per mount
  }, []);

  return <div className="gjs-host" ref={containerRef} />;
}
