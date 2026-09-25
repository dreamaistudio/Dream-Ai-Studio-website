-- Allow 'website' category in creations table
alter table creations drop constraint if exists creations_category_check;
alter table creations add constraint creations_category_check check (category in ('song', 'video', 'app', 'website'));
