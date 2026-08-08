"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { useConfirmation } from "@/components/shared/confirmation-provider";
import type { FieldConfig, ModuleConfig } from "@/lib/module-config";

type Item = Record<string, unknown> & { _id: string };

const nested = (item: unknown, path: string): unknown =>
  path
    .split(".")
    .reduce<unknown>(
      (value, key) =>
        value && typeof value === "object"
          ? (value as Record<string, unknown>)[key]
          : undefined,
      item,
    );
const labelFor = (item: Item) =>
  String(
    item.name ||
      item.email ||
      item.unitNumber ||
      nested(item, "user.name") ||
      item.receiptNumber ||
      item.reference ||
      item.requestNumber ||
      item.issueNumber ||
      item._id,
  );
function setNested(
  target: Record<string, unknown>,
  path: string,
  value: unknown,
) {
  const keys = path.split(".");
  let cursor = target;
  keys.forEach((key, index) => {
    if (index === keys.length - 1) cursor[key] = value;
    else {
      cursor[key] = (cursor[key] as Record<string, unknown>) || {};
      cursor = cursor[key] as Record<string, unknown>;
    }
  });
}
function display(value: unknown, key: string) {
  if (value === null || value === undefined || value === "")
    return "Not provided";
  if (typeof value === "object") return labelFor(value as Item);
  if (key.toLowerCase().includes("date") || key.endsWith("At")) {
    const date = new Date(String(value));
    if (!Number.isNaN(date.valueOf()))
      return date.toLocaleDateString("en-UG", { timeZone: "Africa/Kampala" });
  }
  if (key.toLowerCase().includes("amount") || key === "monthlyRent")
    return new Intl.NumberFormat("en-UG", {
      style: "currency",
      currency: "UGX",
      maximumFractionDigits: 0,
    }).format(Number(value));
  return String(value).replaceAll("_", " ");
}

export function ResourceManager({
  config,
  tenantMode = false,
}: {
  config: ModuleConfig;
  tenantMode?: boolean;
}) {
  const confirm = useConfirmation();
  const [items, setItems] = useState<Item[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Item | null>(null);
  const [lookups, setLookups] = useState<Record<string, Item[]>>({});
  const [leaseProperty, setLeaseProperty] = useState("");
  const [leaseEligibility, setLeaseEligibility] = useState<{
    eligibleProperties: number;
    eligibleUnits: number;
    eligibleTenants: number;
  } | null>(null);
  const [selected, setSelected] = useState<Item | null>(null);
  const [printScope, setPrintScope] = useState<"daily" | "all">("daily");
  const [printGeneratedAt, setPrintGeneratedAt] = useState("");
  const [notificationResidence, setNotificationResidence] = useState("");
  const requestWorkflow = ["maintenance", "issues"].includes(config.resource);
  const statusUpdate = Boolean(editing && requestWorkflow && !tenantMode);

  const load = useCallback(async () => {
    setLoading(true);
    const response = await fetch(
      `/api/${config.resource}?limit=100&q=${encodeURIComponent(query)}`,
      { cache: "no-store" },
    );
    const result = await response.json();
    if (response.ok) {
      setItems(result.data || []);
      setTotal(result.meta?.total || 0);
      setError("");
    } else setError(result.message || "Unable to load records.");
    setLoading(false);
  }, [config.resource, query]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), query ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [load, query]);
  useEffect(() => {
    const search = (event: Event) =>
      setQuery(String((event as CustomEvent).detail || ""));
    window.addEventListener("workspace-search", search);
    return () => window.removeEventListener("workspace-search", search);
  }, []);
  useEffect(() => {
    if (!open) return;
    if (config.resource === "leases" && !editing) {
      fetch("/api/leases/options", { cache: "no-store" })
        .then(async (response) => {
          const result = await response.json();
          if (!response.ok)
            throw new Error(result.message || "Lease options unavailable.");
          setLookups({
            properties: result.data.properties || [],
            units: result.data.units || [],
            tenants: result.data.tenants || [],
          });
          setLeaseEligibility(result.meta || null);
        })
        .catch((caught) =>
          setError(
            caught instanceof Error
              ? caught.message
              : "Lease options unavailable.",
          ),
        );
      return;
    }
    const sources = [
      ...new Set(
        config.fields
          .filter((field) => field.source)
          .map((field) => field.source as string),
      ),
    ];
    Promise.all(
      sources.map(async (source) => {
        const response = await fetch(`/api/${source}?limit=100`, {
          cache: "no-store",
        });
        const result = await response.json();
        return [source, result.data || []] as const;
      }),
    ).then((entries) => setLookups(Object.fromEntries(entries)));
  }, [open, editing, config.fields, config.resource]);

  const activeFields = useMemo(() => {
    if (statusUpdate)
      return config.fields.filter((field) => field.name === "status");
    if (tenantMode)
      return config.fields.filter(
        (field) =>
          !["tenant", "unit", "assignee", "status"].includes(field.name),
      );
    return config.fields;
  }, [config.fields, statusUpdate, tenantMode]);

  async function upload(field: FieldConfig, files: File[]) {
    const assets = [];
    for (const file of files) {
      const form = new FormData();
      form.set("file", file);
      form.set("category", config.resource);
      form.set("saveDocument", "false");
      const response = await fetch("/api/upload", {
        method: "POST",
        body: form,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Upload failed.");
      assets.push(result.data.asset);
    }
    return field.multiple ? assets : assets[0];
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const critical =
      statusUpdate ||
      ["leases", "payments"].includes(config.resource) ||
      (tenantMode && requestWorkflow && !editing);
    if (
      critical &&
      !(await confirm({
        title: statusUpdate
          ? "Change this request status?"
          : editing
            ? "Save these critical changes?"
            : "Submit this record?",
        message: statusUpdate
          ? "The tenant will be notified and the status change will be written to the audit log."
          : tenantMode && requestWorkflow
            ? "After submission, the request details will be locked to preserve an accurate record."
            : "This action affects tenancy or financial records and will be written to the audit log.",
        confirmLabel: statusUpdate
          ? "Update status"
          : tenantMode && requestWorkflow
            ? "Submit request"
            : "Confirm and save",
      }))
    )
      return;
    setSaving(true);
    setError("");
    const form = new FormData(formElement);
    const payload: Record<string, unknown> = {};
    try {
      for (const field of activeFields) {
        const entry = form.get(field.name);
        if (field.type === "file") {
          const files = form
            .getAll(field.name)
            .filter(
              (value) => value instanceof File && value.size > 0,
            ) as File[];
          if (files.length)
            setNested(payload, field.name, await upload(field, files));
          continue;
        }
        if (field.type === "checkbox") {
          setNested(payload, field.name, entry !== null);
          continue;
        }
        if (entry === null || entry === "") continue;
        let value: unknown = entry;
        if (field.type === "number") value = Number(entry);
        if (field.name === "channels") value = [entry];
        setNested(payload, field.name, value);
      }
      const response = await fetch(
        editing
          ? `/api/${config.resource}/${editing._id}`
          : `/api/${config.resource}`,
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || "Unable to save record.");
      formElement.reset();
      setNotice(
        statusUpdate
          ? "Request status updated successfully."
          : editing
            ? "Record updated successfully."
            : "Record created successfully.",
      );
      setOpen(false);
      setEditing(null);
      await load();
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Unable to save record.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function remove(item: Item) {
    if (
      !(await confirm({
        title: "Delete this record permanently?",
        message:
          "This cannot be undone. Related records may prevent deletion, and every attempt is audited.",
        confirmLabel: "Delete record",
        tone: "danger",
      }))
    )
      return;
    const response = await fetch(`/api/${config.resource}/${item._id}`, {
      method: "DELETE",
    });
    const result = await response.json();
    if (!response.ok) {
      setError(result.message || "Delete failed.");
      return;
    }
    setNotice("Record deleted.");
    await load();
  }

  function edit(item: Item) {
    setEditing(item);
    setOpen(true);
    setNotice("");
  }
  function printReport(scope: "daily" | "all") {
    setPrintScope(scope);
    setPrintGeneratedAt(new Date().toISOString());
    window.setTimeout(() => window.print(), 0);
  }
  const reportItems =
    printScope === "all"
      ? items
      : items.filter((item) => {
          const value = item.createdAt || item.issuedAt || item.paidAt;
          return (
            value &&
            new Date(String(value)).toDateString() === new Date().toDateString()
          );
        });

  return (
    <>
      <section className="page-heading module-heading">
        <div>
          <div className="eyebrow live-eyebrow">
            <i />
            {tenantMode
              ? "Resident services connected"
              : "Live workspace connected"}
          </div>
          <h1>{config.title}</h1>
          <p>{config.description}</p>
        </div>
        <div className="heading-actions module-report-actions">
          <button
            type="button"
            className="button button-ghost report-daily"
            aria-label={`Print today's ${config.title.toLowerCase()} report`}
            title="Print daily report"
            onClick={() => printReport("daily")}
          >
            <Icon name="receipt" />
            <span>Print daily report</span>
          </button>
          <button
            type="button"
            className="button button-ghost report-all"
            onClick={() => printReport("all")}
          >
            <Icon name="document" />
            <span>Print all</span>
          </button>
          {!config.readOnly && Boolean(config.action) && (
            <button
              type="button"
              className="button module-primary-action"
              onClick={() => {
                setEditing(null);
                setLeaseProperty("");
                setOpen(!open);
              }}
            >
              <Icon name={open ? "close" : "plus"} />
              <span>{open ? "Close form" : config.action}</span>
            </button>
          )}
        </div>
      </section>
      {(error || notice) && (
        <div className={`workspace-alert ${error ? "error" : "success"}`}>
          {error || notice}
          <button
            type="button"
            onClick={() => {
              setError("");
              setNotice("");
            }}
          >
            <Icon name="close" />
          </button>
        </div>
      )}
      {open && (
        <form
          className={`panel resource-form ${statusUpdate ? "status-workflow-form" : ""}`}
          onSubmit={submit}
          onChange={(event) => {
            const target = event.target;
            if (!(target instanceof HTMLSelectElement)) return;
            if (config.resource === "leases" && target.name === "property")
              setLeaseProperty(target.value);
            if (
              config.resource === "notifications" &&
              target.name === "residence"
            )
              setNotificationResidence(target.value);
          }}
          key={editing ? editing._id : "new"}
        >
          <div className="resource-form-heading">
            <div>
              <span className="form-kicker">
                {statusUpdate
                  ? "Submitted details are protected"
                  : editing
                    ? "Update existing record"
                    : "Create a complete record"}
              </span>
              <h2>
                {statusUpdate
                  ? "Change request status"
                  : editing
                    ? `Edit ${config.title}`
                    : config.action}
              </h2>
              <p>
                {statusUpdate
                  ? "Only the workflow status can be changed. The original request and supporting evidence remain exactly as submitted."
                  : "Complete the information a property manager would naturally collect. Uploaded evidence remains securely attached to its authorized record."}
              </p>
              {config.resource === "leases" && !editing && leaseEligibility && (
                <div className="lease-eligibility">
                  <span>
                    <b>{leaseEligibility.eligibleProperties}</b> properties
                  </span>
                  <span>
                    <b>{leaseEligibility.eligibleUnits}</b> portfolio units
                  </span>
                  <span>
                    <b>{leaseEligibility.eligibleTenants}</b> tenant profiles
                  </span>
                </div>
              )}
              {config.resource === "leases" &&
                !editing &&
                leaseEligibility &&
                (!leaseEligibility.eligibleUnits ||
                  !leaseEligibility.eligibleTenants) && (
                  <div className="lease-option-warning">
                    <Icon name="shield" />
                    <span>
                      <strong>Lease prerequisites required</strong>
                      <small>
                        Add at least one unit and one tenant profile. Exact
                        availability is validated against the selected lease
                        dates when you save.
                      </small>
                    </span>
                  </div>
                )}
            </div>
            <span className="form-heading-icon">
              <Icon name={statusUpdate ? "shield" : "document"} />
            </span>
          </div>
          <div className="resource-fields">
            {activeFields.map((field) => {
              let options = field.source ? lookups[field.source] || [] : [];
              if (
                config.resource === "leases" &&
                field.source === "units" &&
                leaseProperty
              )
                options = options.filter(
                  (option) =>
                    String(
                      nested(option, "property._id") ||
                        nested(option, "property"),
                    ) === leaseProperty,
                );
              if (
                config.resource === "notifications" &&
                field.source === "units" &&
                notificationResidence
              )
                options = options.filter(
                  (option) =>
                    String(
                      nested(option, "property._id") ||
                        nested(option, "property"),
                    ) === notificationResidence,
                );
              return (
                <ResourceField
                  key={field.name}
                  field={field}
                  item={editing}
                  options={options}
                />
              );
            })}
          </div>
          <div className="resource-form-actions">
            <button
              type="button"
              className="button button-ghost"
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="button" disabled={saving}>
              {saving ? <span className="spinner" /> : <Icon name="check" />}
              {saving
                ? "Saving record..."
                : statusUpdate
                  ? "Update status"
                  : "Save and continue"}
            </button>
          </div>
        </form>
      )}
      <section className="panel data-panel resource-panel">
        <div className="data-toolbar">
          <label>
            <Icon name="search" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`Search ${config.title.toLowerCase()} by name, reference or status`}
            />
          </label>
          <span className="record-count">
            <i />
            {total} live {total === 1 ? "record" : "records"}
          </span>
        </div>
        {loading ? (
          <div className="data-state">
            <span className="spinner dark" /> Fetching the latest records...
          </div>
        ) : items.length === 0 ? (
          <div className="data-state empty enhanced-empty">
            <span className="empty-illustration">
              <Icon
                name={config.resource === "tenants" ? "users" : "document"}
              />
              <i />
              <b />
            </span>
            <strong>
              Your {config.title.toLowerCase()} workspace is ready
            </strong>
            <span>
              {config.readOnly || !config.action
                ? "Completed activity will appear here automatically."
                : `Create the first ${config.title.toLowerCase().replace(/s$/, " ").trim()} to begin building this part of the portfolio.`}
            </span>
            {!config.readOnly && Boolean(config.action) && (
              <button
                type="button"
                className="button"
                onClick={() => {
                  setEditing(null);
                  setLeaseProperty("");
                  setOpen(true);
                }}
              >
                <Icon name="plus" />
                {config.action}
              </button>
            )}
          </div>
        ) : (
          <div className="resource-table-wrap">
            <div
              className="resource-table"
              style={
                {
                  "--columns": config.columns.length + 1,
                } as React.CSSProperties
              }
            >
              <div className="resource-row resource-head">
                {config.columns.map((column) => (
                  <span key={column.key}>{column.label}</span>
                ))}
                <span>Controls</span>
              </div>
              {items.map((item) => (
                <div className="resource-row" key={item._id}>
                  {config.columns.map((column) => {
                    const value = nested(item, column.key);
                    return (
                      <span key={column.key} data-label={column.label}>
                        {typeof value === "string" &&
                        value.startsWith("http") ? (
                          <a href={value} target="_blank" rel="noreferrer">
                            Open file <Icon name="arrow" />
                          </a>
                        ) : (
                          <>
                            {(column.key === "status" ||
                              column.key === "priority" ||
                              column.key === "type" ||
                              column.key === "kind") && (
                              <i className={`status-dot ${String(value)}`} />
                            )}
                            <b>{display(value, column.key)}</b>
                          </>
                        )}
                      </span>
                    );
                  })}
                  <span className="row-controls">
                    <button type="button" onClick={() => setSelected(item)}>
                      View
                    </button>
                    {config.resource === "receipts" &&
                      typeof nested(item, "pdf.url") === "string" && (
                        <button
                          type="button"
                          onClick={() =>
                            window.open(
                              String(nested(item, "pdf.url")),
                              "_blank",
                              "noopener,noreferrer",
                            )
                          }
                        >
                          Print receipt
                        </button>
                      )}
                    {!config.readOnly && requestWorkflow && !tenantMode && (
                      <button
                        type="button"
                        className="status-control"
                        onClick={() => edit(item)}
                      >
                        Change status
                      </button>
                    )}
                    {!config.readOnly && requestWorkflow && tenantMode && (
                      <span className="workflow-lock">
                        <Icon name="shield" />
                        Submission locked
                      </span>
                    )}
                    {!config.readOnly && !requestWorkflow && (
                      <>
                        <button type="button" onClick={() => edit(item)}>
                          Edit
                        </button>
                        <button
                          type="button"
                          className="danger"
                          onClick={() => remove(item)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                    {config.readOnly && (
                      <span className="workflow-lock">View only</span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
      <section className="print-module-report" aria-hidden="true">
        <header>
          <span>Arua Rental Property Intelligence</span>
          <h1>
            {config.title}{" "}
            {printScope === "daily" ? "daily activity" : "complete report"}
          </h1>
          <p>
            Generated{" "}
            {printGeneratedAt
              ? new Date(printGeneratedAt).toLocaleString("en-UG", {
                  timeZone: "Africa/Kampala",
                })
              : "when printed"}{" "}
            · {reportItems.length} record{reportItems.length === 1 ? "" : "s"}
          </p>
        </header>
        <table>
          <thead>
            <tr>
              <th>#</th>
              {config.columns.map((column) => (
                <th key={column.key}>{column.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {reportItems.map((item, index) => (
              <tr key={item._id}>
                <td>{index + 1}</td>
                {config.columns.map((column) => (
                  <td key={column.key}>
                    {display(nested(item, column.key), column.key)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <footer>
          Prepared from the authorized {tenantMode ? "resident" : "management"}{" "}
          workspace.
        </footer>
      </section>
      {selected && (
        <div
          className="record-detail-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <section className="record-detail" role="dialog" aria-modal="true">
            <header>
              <div>
                <span className="form-kicker">Record details</span>
                <h2>{labelFor(selected)}</h2>
              </div>
              <button type="button" onClick={() => setSelected(null)}>
                <Icon name="close" />
              </button>
            </header>
            <div>
              {config.columns.map((column) => (
                <article key={column.key}>
                  <span>{column.label}</span>
                  <strong>
                    {display(nested(selected, column.key), column.key)}
                  </strong>
                </article>
              ))}
            </div>
            <footer>
              <button
                type="button"
                className="button button-ghost"
                onClick={() => setSelected(null)}
              >
                Close
              </button>
              {config.resource === "receipts" &&
                typeof nested(selected, "pdf.url") === "string" && (
                  <button
                    type="button"
                    className="button"
                    onClick={() =>
                      window.open(
                        String(nested(selected, "pdf.url")),
                        "_blank",
                        "noopener,noreferrer",
                      )
                    }
                  >
                    <Icon name="receipt" />
                    Print receipt
                  </button>
                )}
            </footer>
          </section>
        </div>
      )}
    </>
  );
}

function ResourceField({
  field,
  item,
  options,
}: {
  field: FieldConfig;
  item: Item | null;
  options: Item[];
}) {
  const rawValue = nested(item, field.name);
  const referenceValue =
    field.type === "reference" && rawValue && typeof rawValue === "object"
      ? (rawValue as Item)._id
      : rawValue;
  const normalizedValue =
    field.type === "date" && referenceValue
      ? String(referenceValue).slice(0, 10)
      : referenceValue;
  const common = {
    name: field.name,
    required: field.required,
    defaultValue: normalizedValue === undefined ? "" : String(normalizedValue),
    placeholder: field.placeholder || `Enter ${field.label.toLowerCase()}`,
  };
  return (
    <label
      className={
        field.type === "textarea" || field.type === "file" ? "field-wide" : ""
      }
    >
      <span>
        {field.label}
        {field.required && <b>Required</b>}
      </span>
      {field.type === "textarea" ? (
        <textarea {...common} rows={5} />
      ) : field.type === "select" ? (
        <select {...common}>
          <option value="">Choose an option</option>
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : field.type === "reference" ? (
        <select {...common}>
          <option value="">Choose from available records</option>
          {options.map((option) => (
            <option key={option._id} value={option._id}>
              {labelFor(option)}
            </option>
          ))}
        </select>
      ) : field.type === "file" ? (
        <input
          name={field.name}
          required={field.required && !item}
          type="file"
          multiple={field.multiple}
          accept="image/*,video/*,application/pdf,.doc,.docx"
        />
      ) : field.type === "checkbox" ? (
        <input
          name={field.name}
          type="checkbox"
          defaultChecked={Boolean(rawValue)}
        />
      ) : (
        <input
          {...common}
          type={field.type || "text"}
          step={field.type === "number" ? "0.01" : undefined}
        />
      )}
    </label>
  );
}
