"use client";

// Drop inside any <form> that posts to a spam-guarded server action.
// The visible-to-bots text field must stay empty; the timestamp lets the
// server reject submissions that arrive impossibly fast.
export default function BotTrap() {
  return (
    <>
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
      >
        <label>
          Leave this field empty
          <input
            type="text"
            name="contact_pref"
            tabIndex={-1}
            autoComplete="off"
            defaultValue=""
          />
        </label>
      </div>

      <input
        type="hidden"
        name="form_ts"
        ref={(element) => {
          // Set on the client only, so it never mismatches server HTML.
          if (element && !element.value) {
            element.value = String(Date.now());
          }
        }}
      />
    </>
  );
}
