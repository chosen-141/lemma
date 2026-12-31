CREATE TABLE `history` (
	`work` text NOT NULL,
	`version` integer NOT NULL,
	`snapshot` text NOT NULL,
	PRIMARY KEY(`work`, `version`)
);
--> statement-breakpoint
CREATE TABLE `marks` (
	`source` text NOT NULL,
	`target` text NOT NULL,
	`kind` text NOT NULL,
	PRIMARY KEY(`source`, `target`, `kind`)
);
--> statement-breakpoint
CREATE INDEX `mark_target` ON `marks` (`target`);--> statement-breakpoint
CREATE TABLE `members` (
	`uid` text PRIMARY KEY NOT NULL,
	`handle` text NOT NULL,
	`bio` text NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `members_handle_unique` ON `members` (`handle`);--> statement-breakpoint
CREATE TABLE `remarks` (
	`id` text PRIMARY KEY NOT NULL,
	`work` text NOT NULL,
	`author` text NOT NULL,
	`body` text NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `work_replies` ON `remarks` (`work`);--> statement-breakpoint
CREATE TABLE `works` (
	`id` text PRIMARY KEY NOT NULL,
	`author` text NOT NULL,
	`kind` text NOT NULL,
	`project` text NOT NULL,
	`field` integer NOT NULL,
	`title` text NOT NULL,
	`summary` text NOT NULL,
	`body` text NOT NULL,
	`url` text NOT NULL,
	`file` text NOT NULL,
	`language` text NOT NULL,
	`created` integer NOT NULL,
	`updated` integer NOT NULL,
	`version` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `recent` ON `works` (`updated`);--> statement-breakpoint
CREATE INDEX `works_author` ON `works` (`author`);--> statement-breakpoint
CREATE INDEX `works_project` ON `works` (`project`);