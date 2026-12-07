create or replace function private.validar_reserva() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if tg_op='INSERT' then
  if private.papel() is distinct from 'professor' or new.solicitante_profile_id is distinct from auth.uid() or not exists(select 1 from public.professores p where p.profile_id=auth.uid() and p.status='ativo') then
   raise exception 'FORBIDDEN: only own teacher reservation' using errcode='42501';
  end if;
  -- Ambas as entradas (RPC e INSERT direto) passam aqui antes de gravar no GiST.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('gralia.reservas:' || new.sala_id::text, 0)
  );

  -- O início pode ter vencido enquanto a transação aguardava a sala.
  if new.inicio<=pg_catalog.clock_timestamp() or new.status<>'ativa' or not exists(select 1 from public.salas s where s.id=new.sala_id and s.ativa) then
   raise exception 'VALIDATION_ERROR: future start and active room required' using errcode='23514';
  end if;
 else
  -- UPDATE já pode deter o lock da linha. Um cancelamento só retira o
  -- intervalo do índice de exclusão e não solicita o advisory lock.
  if old.status<>'ativa' or new.status<>'cancelada' or not (private.papel()='admin' or (private.papel()='professor' and old.solicitante_profile_id=auth.uid())) then
   raise exception 'FORBIDDEN: reservation cancellation' using errcode='42501';
  end if;
  new.cancelada_por:=auth.uid(); new.cancelada_em:=clock_timestamp();
 end if;
 return new;
end $$;
