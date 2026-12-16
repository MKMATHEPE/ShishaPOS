begin;
do $$ declare actor uuid; eid bigint:=890000000000760; snapshot jsonb; payload jsonb; flavour text; coal numeric; begin
 select id into actor from public.pos_profiles where role='Admin' and not coalesce(paused,false) limit 1;
 if actor is null then raise exception 'Test needs an active Admin';end if;
 update public.pos_stock set quantity=100 where name='Coal';
 select jsonb_agg(to_jsonb(s) order by id) into snapshot from public.pos_stock s where name<>'Coal';
 perform set_config('request.jwt.claim.sub',actor::text,true);set local role authenticated;
 foreach flavour in array array['Love 66','Sheik Money','Mix: Love 66 + Sheik Money','Mix: Lady Killer + Mint Cream'] loop
  select quantity into coal from public.pos_stock where name='Coal';
  payload:=jsonb_build_object('id',eid,'flavour',flavour,'type','full','payment','cash','price',170,'time',now(),'session_date',(now() at time zone 'Africa/Johannesburg')::date,'sold_by','Rollback test');
  perform public.record_pos_sale(payload);perform public.record_pos_sale(payload);
  if (select quantity from public.pos_stock where name='Coal')<>coal-2 then raise exception 'Mix must deduct coal once';end if;
  perform public.cancel_pos_order(eid);
  if (select quantity from public.pos_stock where name='Coal')<>coal then raise exception 'Cancellation must restore coal';end if;
  eid:=eid+1;
 end loop;
 foreach flavour in array array['Mix: Love 66 + Love 66','Mix: Unknown + Mint Cream','Mix: Lady Killer + Mint Cream + Joker'] loop
  payload:=jsonb_set(jsonb_set(payload,'{id}',to_jsonb(eid)),'{flavour}',to_jsonb(flavour));
  begin
   perform public.record_pos_sale(payload);
   raise exception 'Invalid mix accepted' using errcode='23514';
  exception when raise_exception then
   if sqlerrm not like 'Unknown flavour%' then raise;end if;
  end;
  eid:=eid+1;
 end loop;
 reset role;
 if snapshot is distinct from (select jsonb_agg(to_jsonb(s) order by id) from public.pos_stock s where name<>'Coal') then raise exception 'Noncoal inventory changed';end if;
end $$;

rollback;
