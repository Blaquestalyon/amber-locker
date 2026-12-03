-- The Fine Print — Seed Data
-- Idempotent: ON CONFLICT DO NOTHING throughout
-- Apply after schema.sql

-- ---------------------------------------------------------------------------
-- Episodes (16 episodes, all published=true)
-- ---------------------------------------------------------------------------
INSERT INTO fp_episodes (number, slug, title, timeline_label, synopsis, hook_line, image_panels, pub_date, published)
VALUES
(1, 'special-delivery',
 'Special Delivery',
 'Thursday, 3:47 PM',
 'Accountant Arthur Ledger, recently made redundant from a firm that no longer exists for reasons he doesn''t understand, stumbles into Post Office No. 0½ while looking for a shortcut. The Ghost Postmaster offers him a job on the spot. Arthur, reviewing the pension terms carefully, accepts.',
 'Accountant Arthur Ledger discovers Post Office No. 0½ and is hired on the spot by a ghost.',
 ARRAY['panels/ep001-p1.jpg','panels/ep001-p2.jpg','panels/ep001-p3.jpg','panels/ep001-p4.jpg','panels/ep001-p5.jpg','panels/ep001-p6.jpg'],
 '2026-01-08', true),

(2, 'new-employee-orientation',
 'New Employee Orientation',
 'Friday, 8:52 AM',
 'Arthur receives his badge (embossed with an incorrect name), a 666-volume handbook (Vol. 1 of 666 is guarded by a sleeping dragon), a tour of impossible departments, and a payslip inflated by 100 years of temporal overtime — all in fifteen minutes.',
 'Higgins receives a badge, a 666-volume handbook, a tour of impossible departments, and a payslip inflated by 100 years of temporal overtime.',
 ARRAY['panels/ep002-p1.jpg','panels/ep002-p2.jpg','panels/ep002-p3.jpg','panels/ep002-p4.jpg','panels/ep002-p5.jpg','panels/ep002-p6.jpg'],
 '2026-01-15', true),

(3, 'special-handling',
 'Special Handling',
 'Saturday, 9:03 AM',
 'A prophecy postmarked 1803, addressed to "The Newest Arrival," arrives at Arthur''s desk. It is marked COD. The storage fee is £3,847.22. There is no guarantee of a refund. Arthur reads the terms of the prophecy very carefully and finds three sub-clauses.',
 'A prophecy postmarked 1803 addressed to "The Newest Arrival" finds its way to Higgins''s desk — COD, £3,847.22, with no guarantee of a refund.',
 ARRAY['panels/ep003-p1.jpg','panels/ep003-p2.jpg','panels/ep003-p3.jpg','panels/ep003-p4.jpg','panels/ep003-p5.jpg','panels/ep003-p6.jpg'],
 '2026-01-22', true),

(4, 'undeliverable-prophecies',
 'Undeliverable Prophecies',
 'The Following Monday, 11:14 AM',
 'Arthur discovers the Undeliverable Prophecy vault: 220 years of prophetic correspondence that couldn''t be delivered because the recipients hadn''t been born yet, didn''t exist, or objected on principle. One is addressed to him. It is very specific about his socks.',
 'A prophecy postmarked 1803 arrives for Arthur — 220 years'' storage fees, COD.',
 ARRAY['panels/ep004-p1.jpg','panels/ep004-p2.jpg','panels/ep004-p3.jpg','panels/ep004-p4.jpg','panels/ep004-p5.jpg','panels/ep004-p6.jpg'],
 '2026-01-29', true),

(5, 'correspondence-with-the-deceased',
 'Correspondence with the Deceased',
 'Wednesday, 2:33 PM',
 'A solicitor''s letter from 1843 is finally delivered to the founding Ghost Postmaster. It requests payment for services rendered. A second letter, arriving simultaneously, bills for 180 years of posthumous anxiety caused by waiting for the first letter.',
 'A solicitor''s 1843 letter finally reaches the founding postmaster; a second letter bills for posthumous anxiety.',
 ARRAY['panels/ep005-p1.jpg','panels/ep005-p2.jpg','panels/ep005-p3.jpg','panels/ep005-p4.jpg','panels/ep005-p5.jpg','panels/ep005-p6.jpg'],
 '2026-02-05', true),

(6, 'time-dilation-payroll',
 'Time-Dilation Payroll',
 'Friday, 4:59 PM — Month One Close',
 'Arthur processes payroll for the month. Fifteen minutes spent in the Temporal Sorting Room counts as 97.3 years of billable time. His own cheque arrives before he finishes writing it. The Clerk is entirely unsurprised. Arthur has become Employee of the Century before completing his first month.',
 'Fifteen minutes in the Temporal Sorting Room earns Arthur ¢4,782,651.00 and Employee of the Century.',
 ARRAY['panels/ep006-p1.jpg','panels/ep006-p2.jpg','panels/ep006-p3.jpg','panels/ep006-p4.jpg','panels/ep006-p5.jpg','panels/ep006-p6.jpg'],
 '2026-02-12', true),

(7, 'pension-liabilities-the-immortality-clause',
 'Pension Liabilities (The Immortality Clause)',
 'Six Weeks Later — Tuesday, 10:07 AM',
 'Arthur audits the immortal employee pension fund and discovers it exceeds global GDP by a factor of eleven. Edith Lorne, who has been accruing pension since 3200 BC, receives a commemorative mug every century. There are 51 mugs in her office. She''d like them to stop.',
 'The immortal employee pension fund exceeds global GDP; Edith Lorne has been accruing since 3200 BC.',
 ARRAY['panels/ep007-p1.jpg','panels/ep007-p2.jpg','panels/ep007-p3.jpg','panels/ep007-p4.jpg','panels/ep007-p5.jpg','panels/ep007-p6.jpg'],
 '2026-02-19', true),

(8, 'demon-expense-reports',
 'Demon Expense Reports',
 'The Wednesday After — 3:22 PM',
 'Corporate demon Mortimer Grimshaw files 18 years of quarterly expenses in one visit. Arthur finds 18 years of incorrect VAT submissions — all in Mortimer''s favour. Mortimer, who expected to be thrown out, is quietly impressed. Arthur finds this unsettling.',
 'Corporate demon Mortimer files quarterly expenses; Arthur finds 18 years of incorrect VAT — in the demon''s favour.',
 ARRAY['panels/ep008-p1.jpg','panels/ep008-p2.jpg','panels/ep008-p3.jpg','panels/ep008-p4.jpg','panels/ep008-p5.jpg','panels/ep008-p6.jpg'],
 '2026-02-26', true),

(9, 'wizard-licensing-renewals',
 'Wizard Licensing Renewals',
 'Four Months In — Thursday, 9:46 AM',
 'Arthur''s practitioner licence is provisional because the licensing board itself has never been properly licensed. Arthur, finding this procedurally intolerable, licences the licensing board. They thank him. His licence remains provisional on a technicality he has not found yet.',
 'Arthur''s licence is provisional because the licensing board itself is unlicensed — so he licences them.',
 ARRAY['panels/ep009-p1.jpg','panels/ep009-p2.jpg','panels/ep009-p3.jpg','panels/ep009-p4.jpg','panels/ep009-p5.jpg','panels/ep009-p6.jpg'],
 '2026-03-05', true),

(10, 'quarterly-time-travel-reporting',
 'Quarterly Time-Travel Reporting',
 'End of Quarter — 5:01 PM',
 'Arthur must file temporal event forms for events that have not yet occurred, some of which are his own future actions. Future-Arthur returns 17 amendments. One creates a closed loop that Arthur must resolve before the form can be submitted. He submits it at 5:01 PM. He always has.',
 'Arthur files temporal event forms for future events; future-Arthur returns 17 amendments and one closed loop.',
 ARRAY['panels/ep010-p1.jpg','panels/ep010-p2.jpg','panels/ep010-p3.jpg','panels/ep010-p4.jpg','panels/ep010-p5.jpg','panels/ep010-p6.jpg'],
 '2026-03-12', true),

(11, 'familiars-union-dispute',
 'Familiars'' Union Dispute',
 'The Following Tuesday, 2:17 PM',
 'The owls, ravens, enchanted letterbox, and the department broomstick go on strike over 70 years of unpaid overtime. Arthur mediates. The settlement requires him to retroactively classify all enchanted objects as part-time employees. He does so. The broomstick sweeps again at 4 PM.',
 'The owls, ravens, enchanted letterbox, and broomstick go on strike; Arthur settles 70 years of back-pay in an afternoon.',
 ARRAY['panels/ep011-p1.jpg','panels/ep011-p2.jpg','panels/ep011-p3.jpg','panels/ep011-p4.jpg','panels/ep011-p5.jpg','panels/ep011-p6.jpg'],
 '2026-03-19', true),

(12, 'archive-of-unmailed-love-letters',
 'Archive of Unmailed Love Letters',
 'Three Weeks Later — Friday, 7:08 PM',
 'Arthur discovers Vault 14-C: letters that were written but never sent — catalogued, preserved, and delivered to no one. Among them is a letter from Cornelius Quill to Edith Lorne, written in 1887. Both are still here. The letter has never been delivered because delivery would require both sender and recipient to no longer exist simultaneously.',
 'Arthur discovers the vault of unsent letters, including one from Cornelius Quill to Edith Lorne, never deliverable while both exist.',
 ARRAY['panels/ep012-p1.jpg','panels/ep012-p2.jpg','panels/ep012-p3.jpg','panels/ep012-p4.jpg','panels/ep012-p5.jpg','panels/ep012-p6.jpg'],
 '2026-03-26', true),

(13, 'audit-by-the-bureau-of-miracles',
 'Audit by the Bureau of Miracles',
 'Monday, 9:00 AM Sharp',
 'Bureau Inspector Crewe arrives with penalty demands totalling £1.4 million for unlicensed miracle activity. Arthur''s arithmetic reveals the Bureau has been invoicing incorrectly for 40 years and currently owes the Post Office £312,000. Inspector Crewe requests a receipt.',
 'Bureau Inspector Crewe arrives with penalty demands; Arthur''s arithmetic reveals the Bureau owes the Post Office £312,000.',
 ARRAY['panels/ep013-p1.jpg','panels/ep013-p2.jpg','panels/ep013-p3.jpg','panels/ep013-p4.jpg','panels/ep013-p5.jpg','panels/ep013-p6.jpg'],
 '2026-04-02', true),

(14, 'interplanetary-mail-route-pilgrimage',
 'Interplanetary Mail Route Pilgrimage',
 'A Fortnight Thence — 9:03 AM',
 'Arthur hand-delivers a 170-year overdue final notice to an address on Saturn. The invoice is for £7.02. The recipient is a dragon who has been sleeping since the Crimean War. Arthur slips the invoice under the door, marks it delivered, and returns in time for lunch. Nobody woke the dragon.',
 'Arthur hand-delivers a 170-year overdue final notice to Saturn; it''s £7.02.',
 ARRAY['panels/ep014-p1.jpg','panels/ep014-p2.jpg','panels/ep014-p3.jpg','panels/ep014-p4.jpg','panels/ep014-p5.jpg','panels/ep014-p6.jpg'],
 '2026-04-09', true),

(15, 'the-promotion',
 'The Promotion',
 'Friday, 3:14 PM',
 'Arthur is offered Head of Accounts. He reviews Clause 14 of his contract and discovers that accepting department headship risks the holder becoming legally indistinguishable from the department itself. He counter-offers: he will purchase the building outright, become a sole trader, and rent the Post Office back to itself at a fair market rate. The Ghost Postmaster asks where he''ll get the money. Arthur indicates the pension fund.',
 'Arthur is offered Head of Accounts but Clause 14 risks him becoming a department; he counter-offers the building.',
 ARRAY['panels/ep015-p1.jpg','panels/ep015-p2.jpg','panels/ep015-p3.jpg','panels/ep015-p4.jpg','panels/ep015-p5.jpg','panels/ep015-p6.jpg'],
 '2026-04-16', true),

(16, 'the-second-invoice',
 'The Second Invoice',
 'One Year and Eleven Months In — 11:59 PM',
 'The founding debt of Post Office No. 0½ is settled. The original creditor — an entity Arthur recognises as having signed his original employment contract — offers a partnership. Arthur drafts Form P-1: Partnership Agreement for the Operation of Post Office No. 0½, to be held in trust for whoever comes next. He leaves it in the Undeliverable Prophecy vault.',
 'The founding debt of Post Office No. 0½ is settled; the original creditor offers partnership and Arthur writes Form P-1.',
 ARRAY['panels/ep016-p1.jpg','panels/ep016-p2.jpg','panels/ep016-p3.jpg','panels/ep016-p4.jpg','panels/ep016-p5.jpg','panels/ep016-p6.jpg'],
 '2026-04-23', true)
ON CONFLICT (number) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Merch items (10 in-fiction items)
-- ---------------------------------------------------------------------------
INSERT INTO fp_merch_items (slug, name, category, price_display, description, image_path, active)
VALUES
('department-field-manual',
 'Department Field Manual',
 'paper',
 '£14 — manual invoice',
 'A compact reproduction of the first volume of the 666-volume staff handbook. Contains orientation notes, the 14 clauses of standard employment, and one prophecy redacted for legal reasons. 96 pages, cloth spine.',
 '/assets/merch/department-field-manual.png', true),

('arthurs-standard-issue-calculator',
 'Arthur''s Standard-Issue Calculator',
 'desk',
 '£28 — manual invoice',
 'The canonical 4×4 keypad desk calculator, as carried by Arthur Ledger. Performs standard arithmetic. Will not calculate temporal overtime. Engraved: "Post Office No. 0½ — Accounts."',
 '/assets/merch/arthurs-calculator.png', true),

('post-office-exterior-view-print',
 'Post Office No. 0½ — Exterior View',
 'prints',
 '£22 — manual invoice',
 'Archival-quality giclée print of the Post Office exterior, with the star-map dome visible through the second-floor window. Printed on heavyweight cotton rag, 30×40cm. Unsigned edition.',
 '/assets/merch/exterior-view-print.png', true),

('winged-envelope-enamel-pin',
 'Winged Envelope Enamel Pin',
 'wearables',
 '£9 — manual invoice',
 'Hard enamel pin, 28mm width. The official winged-envelope crest of Post Office No. 0½, in brick red and gold on black nickel. Two clutch posts. Suitable for lapels, bags, and union membership badges.',
 '/assets/merch/winged-pin.png', true),

('time-dilation-payroll-mug',
 'Time-Dilation Payroll Mug',
 'desk',
 '£16 — manual invoice',
 'Ceramic mug, 350ml. Features Arthur''s payslip from Episode 006, printed in full — including the line "Temporal Overtime (97.3 yrs): ¢4,782,651.00." Dishwasher safe. Not tax-deductible in this timeline.',
 '/assets/merch/payroll-mug.png', true),

('department-seal-tote-bag',
 'Department Seal Tote Bag',
 'wearables',
 '£18 — manual invoice',
 'Natural canvas tote, 38×42cm with 10cm gusset. Screenprinted with the Department seal in brick red and sepia. Reinforced handles rated to 15kg. Suitable for carrying handbooks, prophecies, or ordinary shopping.',
 '/assets/merch/department-tote.png', true),

('prophecy-postcard-set',
 'Prophecy Postcard Set',
 'paper',
 '£12 — manual invoice',
 'Set of 8 A6 postcards reproducing prophecy envelopes from the archive. Each features a different address, postmark, and delivery annotation. Printed on cream card stock. All prophecies redacted. All storage fees waived.',
 '/assets/merch/postcard-set.png', true),

('star-map-dome-print',
 'Star-Map Dome',
 'prints',
 '£32 — manual invoice',
 'Large-format archival print of the star-map dome interior, 50×50cm. Rendered in navy, gold, and sepia on black. The constellation lines do not correspond to any recognised catalogue. Limited unsigned edition of 150.',
 '/assets/merch/star-map-print.png', true),

('owl-courier-enamel-pin',
 'Owl Courier Enamel Pin',
 'wearables',
 '£11 — manual invoice',
 'Hard enamel pin, 32mm height. The Owl Courier in full flight, winged satchel open. Soft white, gold, and sepia on antique silver. Single clutch post. Union-approved design.',
 '/assets/merch/owl-pin.png', true),

('bureau-audit-form-notepad',
 'Bureau Audit Form Notepad',
 'desk',
 '£10 — manual invoice',
 'A5 notepad, 50 sheets. Printed to resemble an official Bureau of Miracles Audit Form, Form M-7(b), complete with case number field, violation categories, and an "Anomaly Notes" section. For legitimate note-taking purposes only.',
 '/assets/merch/audit-notepad.png', true)
ON CONFLICT (slug) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Memo #0
-- ---------------------------------------------------------------------------
INSERT INTO fp_memos (issue_no, subject, body_md, sent_date, episode_ref)
VALUES (
  0,
  'A Note Before We Begin',
  '*The Department of Undelivered Correspondence welcomes you.*

You are reading this because someone, somewhere, filed your address correctly.

The first proper memo ships next week. In the meantime: tell a friend. The auditors are watching subscription numbers.

— A.L., Accounts',
  CURRENT_DATE,
  NULL
)
ON CONFLICT (issue_no) DO NOTHING;
