import { z } from "zod";

const layoutBlockSchema = z.object({
  id: z.string().optional(),
  label: z.string().optional(),
  placement: z.enum(["top", "center", "bottom"]).optional(),
});

const templateSchema = z.object({
  id: z.string().optional(),
  name: z.string().optional(),
  description: z.string().optional(),
  blocks: z.array(layoutBlockSchema).optional(),
  background: z.string().optional(),
});

export const templateGridSchema = z.object({
  title: z.string().optional(),
  templates: z.array(templateSchema).optional(),
});

export type TemplateGridProps = z.infer<typeof templateGridSchema>;

export function TemplateLayoutGrid({ title, templates }: TemplateGridProps) {
  const safeTemplates = templates ?? [];
  const safeTitle = title ?? "Templates";

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">{safeTitle}</h3>
        <span className="text-xs text-gray-500">
          {safeTemplates.length} layout
          {safeTemplates.length === 1 ? "" : "s"}
        </span>
      </div>

      {safeTemplates.length === 0 ? (
        <div className="mt-4 rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 py-6 text-center text-xs text-gray-500">
          No templates yet
        </div>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {safeTemplates.map((template, index) => (
            <div
              key={template.id ?? `template-${index}`}
              className="rounded-lg border border-gray-100 bg-gray-50 p-4"
            >
              <div className="text-sm font-semibold text-gray-900">
                {template.name ?? "Template"}
              </div>
              <div className="mt-1 text-xs text-gray-600">
                {template.description ?? "Layout for social posts"}
              </div>
              <div className="mt-3 rounded-md border border-gray-200 bg-white p-3">
                <div className="flex h-36 flex-col justify-between text-[10px] text-gray-500">
                  {template.blocks?.map((block, blockIndex) => (
                    <div
                      key={block.id ?? `block-${blockIndex}`}
                      className="rounded bg-gray-100 px-2 py-1"
                    >
                      {block.label ?? "Text block"} · {block.placement ?? "center"}
                    </div>
                  ))}
                  {template.blocks?.length ? null : (
                    <div className="text-center text-xs text-gray-400">
                      No blocks
                    </div>
                  )}
                </div>
              </div>
              {template.background ? (
                <div className="mt-2 text-xs text-gray-500">
                  Background: {template.background}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
