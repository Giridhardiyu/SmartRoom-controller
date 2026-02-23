import type { Room } from "./interfaces";
import { els,  getEl } from "./elements";
import { toDate } from "./sortMeetings";
import { now } from "./handlers";
import { filterToToday, sortByStart, splitByStatus, fmtRange, isNowWithin } from "./sortMeetings";
import { reserve } from "./reserveMeeting";

function renderInfo(room: Room){
  els.roomInfo.innerHTML = `
    <div id="infoMain" class="info-main">
      <div class="room-info">
        <h2 id="room-info-title">${room.name} | <span id="clock-time-room"></span></h2>
        <button id="reserveRoom" class="ghost reserveRoom">Reserve</button>
      </div>
      <img src=${room.img} class="room-info-img">
    </div>
    <div id="infoOverview" class="info-overview">
    </div>
  `
  const roomMeetings = getEl<HTMLDivElement>("infoOverview");
  const reserveBtn = els.roomInfo.querySelector('#reserveRoom');
  if (reserveBtn) {
    reserveBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      reserve(room);
    });
  }
  
  if (room.meetings.length === 0) {
    roomMeetings.innerHTML = `
      <div class="noMeeting">
        <h2>Free all day</h2>
      </div>
    `;
    return;
  }

  var meetings = filterToToday(room.meetings);
  meetings = sortByStart(meetings);

  const { current, future } = splitByStatus(meetings);
  const currentMeeting = current[0] || null;
  const nextMeeting = !currentMeeting ? future[0] : future[0];

  const currentBlock = currentMeeting ? `
    <section class="meeting-block meeting-current">
      <div class="meet-title">
        <p class="meetBadge">Now</p>
        <p class="meetTitle">${currentMeeting.title ?? 'Current meeting'}</p>
        <p class="meetTimings">${fmtRange(currentMeeting.start, currentMeeting.end)}</p>
      </div>
      <div class="meet-assignees">
        <p><u>Assigned for</u> : <span>${currentMeeting.owner ?? '—'}</span></p>
        <p>${Array.isArray(currentMeeting.participants) ? currentMeeting.participants.join(', ') : (currentMeeting.participants ?? '')}</p>
      </div>
    </section>
  ` : '';

  const nextBlock = nextMeeting ? `
    <section class="meeting-block meeting-next">
      <div class="meet-title">
        <p class="meetBadge">Next</p>
        <p class="meetTitle">${nextMeeting.title ?? 'Upcoming meeting'}</p>
        <p class="meetTimings">${fmtRange(nextMeeting.start, nextMeeting.end)}</p>
      </div>
      <div class="meet-assignees">
        <p><u>Assigned for</u> : <span>${nextMeeting.owner ?? '—'}</span></p>
        <p>${Array.isArray(nextMeeting.participants) ? nextMeeting.participants.join(', ') : (nextMeeting.participants ?? '')}</p>
      </div>
    </section>
  ` : '';

  if (meetings.length === 0) {
    roomMeetings.innerHTML = `
      <div class="noMeeting">
        <h2>Free all day</h2>
      </div>
    `;
    return;
  }

  const agendaItems = meetings.map((m) => {
    const badge =
      isNowWithin(m.start, m.end) ? 'Now' :
      (toDate(m.start).getTime() > now() ? 'Upcoming' : 'Past');
    return `
      <li class="agenda-item ${badge.toLowerCase()}">
        <div class="agenda-row">
          <span class="agenda-badge">${badge}</span>
          <span class="agenda-time">${fmtRange(m.start, m.end)}</span>
          <span class="agenda-title">${m.title ?? 'Untitled meeting'}</span>
        </div>
      </li>
    `;
  }).join('');

  if (currentBlock) {
    roomMeetings.classList.add('is-busy');
  } else {
    roomMeetings.classList.remove('is-busy');
  }


  roomMeetings.innerHTML = `
    <div id="meetingInfo" class="meeting-info">
      ${currentBlock}
      ${nextBlock}
      <section class="meeting-agenda">
        <h3>Today’s schedule</h3>
        <ul class="agenda-list">
          ${agendaItems}
        </ul>
      </section>
    </div>
  `;
}

export { renderInfo }