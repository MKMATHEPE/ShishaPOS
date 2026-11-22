-- Admin-only corrections; original creator/time stay immutable to clients.
grant update (sale_date,amount,payment,description,reason), delete on public.pos_manual_sales to authenticated;
drop policy if exists manual_sales_admin_update on public.pos_manual_sales;
create policy manual_sales_admin_update on public.pos_manual_sales for update to authenticated using ((select private.is_pos_admin())) with check ((select private.is_pos_admin()));
drop policy if exists manual_sales_admin_delete on public.pos_manual_sales;
create policy manual_sales_admin_delete on public.pos_manual_sales for delete to authenticated using ((select private.is_pos_admin()));
create or replace function private.check_manual_sale_correction() returns trigger language plpgsql set search_path='' as $$
declare lock_date date;
begin
 select locked_through into lock_date from public.pos_finance_settings where id=true;
 if lock_date is not null and old.sale_date<=lock_date then raise exception 'This accounting period is locked'; end if;
 if tg_op='DELETE' then return old; end if;
 if lock_date is not null and new.sale_date<=lock_date then raise exception 'This accounting period is locked'; end if;
 if new.sale_date>(now() at time zone 'Africa/Johannesburg')::date or new.amount<=0 or btrim(new.description)='' or btrim(new.reason)='' then raise exception 'Enter a valid date, amount, description and reason'; end if;
 return new;
end $$;
drop trigger if exists manual_sale_correction on public.pos_manual_sales;
create trigger manual_sale_correction before update or delete on public.pos_manual_sales for each row execute function private.check_manual_sale_correction();
