let totalScore=0,spinCount=0,spinHistory=[];function handleWheelResult(e){let{label:t,value:i,color:n}=e.detail;spinCount++,totalScore+=i,spinHistory.push({spin:spinCount,label:t,value:i,color:n,timestamp:new Date().toLocaleTimeString()}),console.log(`\u{1F3AF} Giro #${spinCount}:`),console.log(`   Resultado: ${t} puntos (${i})`),console.log(`   Puntuaci\xf3n total: ${totalScore}`),console.log(`   Promedio: ${Math.round(totalScore/spinCount)}`),checkGameRules(i)}function checkGameRules(e){e>=1e3?console.log("\uD83C\uDF8A ¡JACKPOT! Has ganado el premio máximo!"):e>=500?console.log("⭐ ¡Excelente! Premio grande!"):e>=250?console.log("\uD83D\uDC4D ¡Buen premio!"):console.log("\uD83C\uDFAF ¡Sigue intentando!"),spinHistory.length>=3&&spinHistory.slice(-3).every(e=>e.value>=500)&&(console.log("\uD83D\uDD25 ¡BONUS! Tres valores altos consecutivos!"),totalScore+=200)}function updateUI(){}function getGameStats(){return{totalScore,spinCount,average:spinCount>0?totalScore/spinCount:0,history:[...spinHistory]}}function resetGame(){totalScore=0,spinCount=0,spinHistory=[],console.log("\uD83D\uDD04 Juego reiniciado")}function getLastResult(){return window.wheelOfFortune?.getLastResult()||null}function exportGameData(){let e={stats:getGameStats(),exportDate:new Date().toISOString()};console.log("\uD83D\uDCC1 Datos del juego:",e);let t=new Blob([JSON.stringify(e,null,2)],{type:"application/json"}),i=URL.createObjectURL(t),n=document.createElement("a");n.href=i,n.download="wheel-game-data.json",n.click(),URL.revokeObjectURL(i)}document.addEventListener("wheelResult",handleWheelResult),window.gameUtils={getStats:getGameStats,reset:resetGame,getLastResult,exportData:exportGameData,getHistory:()=>[...spinHistory]},console.log("\uD83C\uDFAE Sistema de datos de la rueda cargado!"),console.log("\uD83D\uDCA1 Usa window.gameUtils para acceder a funciones útiles:"),console.log("   - gameUtils.getStats() - Ver estadísticas"),console.log("   - gameUtils.reset() - Reiniciar juego"),console.log("   - gameUtils.exportData() - Exportar datos"),console.log("   - gameUtils.getHistory() - Ver historial completo");let adminStats={totalSpins:0,prizesWon:{},sessionStart:new Date().toISOString()};function handlePrizeWon(e){let{prize:t,isPhysicalPrize:i,stockRemaining:n,totalSpins:o,key:s}=e.detail;adminStats.totalSpins=o,adminStats.prizesWon[s]||(adminStats.prizesWon[s]=0),adminStats.prizesWon[s]++,console.log(""),console.log("\uD83D\uDCCA====== LOG DE ADMINISTRACIÓN ======\uD83D\uDCCA"),console.log(`\u{1F381} Premio otorgado: ${t.name} ${t.icon}`),console.log(`\u{1F522} Giros totales realizados: ${o}`),i&&(console.log(`\u{1F4E6} Stock restante de ${t.name}: ${n}`),0===n?console.log(`\u{1F6A8} \xa1ALERTA CR\xcdTICA! ${t.name} se ha AGOTADO completamente`):n<=2&&console.log(`\u{26A0}\u{FE0F} ADVERTENCIA: Quedan muy pocos ${t.name} (solo ${n})`)),console.log("\uD83D\uDCCA===================================\uD83D\uDCCA"),console.log(""),updateAdminUI(),checkInventoryAlerts()}function updateAdminUI(){let e=document.getElementById("adminPanel"),t=document.getElementById("adminBackdrop");if(e||((t=document.createElement("div")).id="adminBackdrop",t.className="admin-backdrop hidden",document.body.appendChild(t),(e=document.createElement("div")).id="adminPanel",document.body.appendChild(e)),!window.prizeSystem||!window.prizeSystem.inventory){e.innerHTML=`
            <div class="admin-panel-header">
                <h4>\u{23F3} Cargando sistema...</h4>
            </div>
        `;return}let i=window.prizeSystem.getStatistics(),n=window.prizeSystem.calculateDynamicProbabilities(),o="";for(let[e,t]of Object.entries(window.prizeSystem.inventory.prizes)){let i=(100*n[e]).toFixed(1),s="sigue_participando"===e,a="available",d="✅ Disponible";-1===t.stock?(a="infinite",d="∞ Infinito"):0===t.stock?(a="out",d="❌ Agotado"):t.stock<=2?(a="low",d=`\u{26A0}\u{FE0F} ${t.stock}`):d=`\u{2705} ${t.stock}`,o+=`
            <div class="inventory-item" style="${s?"opacity: 0.7;":""}">
                <div class="inventory-header">
                    <span class="inventory-name">${t.icon} ${t.name}</span>
                    <span class="inventory-probability">${i}%</span>
                </div>
                
                <div class="inventory-controls">
                    <div class="stock-controls">
                        <button class="stock-control-btn decrease" onclick="prizeAdmin.updateStock('${e}', -1)" ${t.stock<=0||s?"disabled":""}>
                            \u{2212}
                        </button>
                        <input type="text" 
                               class="stock-input" 
                               value="${s?"∞":t.stock}" 
                               ${s?"readonly":""}
                               onchange="prizeAdmin.setStock('${e}', this.value)"
                               onkeypress="return event.charCode >= 48 && event.charCode <= 57">
                        <button class="stock-control-btn increase" onclick="prizeAdmin.updateStock('${e}', 1)" ${s?"disabled":""}>
                            +
                        </button>
                    </div>
                    
                    <div class="stock-status">
                        <span class="status-label">Estado:</span>
                        <span class="status-value ${a}">${d}</span>
                        ${s?'<span style="font-size: 0.7rem; color: #6c757d;">(Fijo)</span>':""}
                    </div>
                </div>
                
                ${s?'<div style="font-size: 0.75rem; color: #6c757d; text-align: center; margin-top: 8px;">⚠️ Este premio siempre tiene stock infinito</div>':""}
            </div>
        `}e.innerHTML=`
        <div class="admin-panel-header">
            <h4>\u{2699}\u{FE0F} Panel de Administraci\xf3n</h4>
            <button onclick="prizeAdmin.togglePanel()" class="admin-close-btn">\xd7</button>
        </div>
        
        <div class="admin-panel-content">
            <div class="admin-section">
                <h5>\u{1F4CA} Estad\xedsticas</h5>
                <div class="admin-stats-grid">
                    <div class="admin-stat-card">
                        <span class="admin-stat-number">${i.totalSpins}</span>
                        <span class="admin-stat-label">Giros</span>
                    </div>
                    <div class="admin-stat-card">
                        <span class="admin-stat-number">${i.totalPrizesGiven}</span>
                        <span class="admin-stat-label">Premios</span>
                    </div>
                    <div class="admin-stat-card">
                        <span class="admin-stat-number">${window.userLeads?window.userLeads.leads.length:0}</span>
                        <span class="admin-stat-label">Leads</span>
                    </div>
                    <div class="admin-stat-card">
                        <span class="admin-stat-number">${(()=>{try{return window.userLeads&&window.userLeads.getLeadsStatistics().leadsToday||0}catch(e){return 0}})()}</span>
                        <span class="admin-stat-label">Hoy</span>
                    </div>
                </div>
            </div>

            ${prizeAdmin.getLeadsSection()}
            
            <div class="admin-section">
                <h5>\u{1F4E6} Inventario</h5>
                <div class="inventory-grid">
                    ${o}
                </div>
            </div>
            
            <div class="admin-section">
                <h5>\u{1F6E0}\u{FE0F} Controles</h5>
                <div class="controls-grid">
                    <button onclick="prizeAdmin.exportData()" class="admin-button primary">
                        \u{1F4C1} Exportar Lista
                    </button>
                    <button onclick="prizeAdmin.resetInventory()" class="admin-button danger">
                        \u{1F504} Reset
                    </button>
                </div>
            </div>
            
            <div class="admin-footer">
                Sesi\xf3n: ${new Date(adminStats.sessionStart).toLocaleTimeString()}
            </div>
        </div>
    `}function checkInventoryAlerts(){if(!window.prizeSystem||!window.prizeSystem.inventory)return;let e=[],t=[];for(let[i,n]of Object.entries(window.prizeSystem.inventory.prizes))0===n.stock&&n.initialStock>0?t.push(n.name):n.stock>0&&n.stock<=2&&e.push(`${n.name} (${n.stock})`);t.length>0&&(console.warn("\uD83D\uDEA8 PREMIOS AGOTADOS:",t.join(", ")),showAlert(`\xa1ATENCI\xd3N! Premios agotados: ${t.join(", ")}`,"error")),e.length>0&&(console.warn("⚠️ STOCK BAJO:",e.join(", ")),showAlert(`Stock bajo: ${e.join(", ")}`,"warning"))}function showAlert(e,t="info"){let i=document.createElement("div");i.style.cssText=`
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: ${"error"===t?"#e74c3c":"warning"===t?"#f39c12":"#3498db"};
        color: white;
        padding: 20px;
        border-radius: 10px;
        font-weight: bold;
        font-size: 1.1em;
        z-index: 10000;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        max-width: 400px;
        text-align: center;
    `,i.textContent=e,document.body.appendChild(i),setTimeout(()=>{i.remove()},4e3)}let prizeAdmin={exportData:()=>{window.prizeSystem&&window.prizeSystem.exportData()},resetInventory:()=>{confirm("⚠️ ¿Estás seguro de que quieres resetear todo el inventario? Esta acción no se puede deshacer.")&&window.prizeSystem&&(window.prizeSystem.resetInventory(),updateAdminUI(),showAlert("✅ Inventario reseteado correctamente","info"))},adjustStock:(e,t)=>{window.prizeSystem&&window.prizeSystem.adjustStock(e,t)&&(updateAdminUI(),window.wheelOfFortune.updateSectors(),showAlert(`\u{2705} Stock de ${e} ajustado a ${t}`,"info"))},increaseStock:e=>{let t;if(!window.prizeSystem)return;if("sigue_participando"===e)return void showAlert('ℹ️ "Sigue Participando" siempre tiene stock infinito',"info");let i=window.prizeSystem.inventory.prizes[e];if(i){if(-1===i.stock)return void showAlert("ℹ️ Este premio tiene stock infinito","info");t=Math.min(i.stock+1,999),window.prizeSystem.adjustStock(e,t)&&(updateAdminUI(),window.wheelOfFortune.updateSectors(),showAlert(`\u{2795} ${i.name}: Stock aumentado a ${t}`,"info"))}},decreaseStock:e=>{if(!window.prizeSystem)return;if("sigue_participando"===e)return void showAlert('ℹ️ "Sigue Participando" siempre tiene stock infinito',"info");let t=window.prizeSystem.inventory.prizes[e];if(!t)return;if(-1===t.stock)return void showAlert("ℹ️ Este premio tiene stock infinito","info");if(t.stock<=0)return void showAlert("⚠️ No se puede reducir más el stock","warning");let i=Math.max(t.stock-1,0);window.prizeSystem.adjustStock(e,i)&&(updateAdminUI(),window.wheelOfFortune.updateSectors(),showAlert(`\u{2796} ${t.name}: Stock reducido a ${i}`,"info"))},setStock:(e,t)=>{if(!window.prizeSystem)return;if("sigue_participando"===e){showAlert('ℹ️ "Sigue Participando" siempre tiene stock infinito',"info"),updateAdminUI();return}if(!window.prizeSystem.inventory.prizes[e])return;let i=parseInt(t);if(isNaN(i)||i<0||i>999){showAlert("⚠️ Valor debe ser un número entre 0 y 999","warning"),updateAdminUI();return}window.prizeSystem.adjustStock(e,i)&&(updateAdminUI(),window.wheelOfFortune.updateSectors(),console.log(`\u{1F4DD} Stock de ${e} establecido a ${i}`))},togglePanel:()=>{let e=document.getElementById("adminPanel");e&&(e.classList.contains("hidden")?(e.classList.remove("hidden"),prizeAdmin.updateBackdrop(),prizeAdmin.removeShowButton()):(e.classList.add("hidden"),prizeAdmin.updateBackdrop(),prizeAdmin.createShowButton()))},createShowButton:()=>{prizeAdmin.removeShowButton();let e=document.createElement("button");e.id="showAdminPanel",e.className="admin-toggle",e.innerHTML="⚙️ Admin",e.addEventListener("click",()=>{prizeAdmin.togglePanel()}),document.body.appendChild(e)},removeShowButton:()=>{let e=document.getElementById("showAdminPanel");e&&e.remove()},simulateSpins:(e=10)=>{if(!window.prizeSystem)return;console.log(`\u{1F3B2} Simulando ${e} giros...`);let t=[];for(let i=0;i<e;i++){let e=window.prizeSystem.processSpinResult();t.push(e)}return console.log("\uD83D\uDCCA Resultados de la simulación:",t),updateAdminUI(),window.wheelOfFortune.updateSectors(),t},getFullStats:()=>window.prizeSystem?{systemStats:window.prizeSystem.getStatistics(),sessionStats:adminStats,probabilities:window.prizeSystem.calculateDynamicProbabilities()}:null,getLeadsSection:()=>{if(!window.userLeads)return`
                <div class="admin-section">
                    <h5>\u{1F4CB} Leads</h5>
                    <div style="padding: 8px; background: #f8f9fa; border-radius: 4px; color: #6c757d; text-align: center; font-size: 0.8rem;">
                        Sistema no disponible
                    </div>
                </div>
            `;let e=window.userLeads.getLeadsStatistics();return`
            <div class="admin-section">
                <h5>\u{1F4CB} Gesti\xf3n de Leads</h5>
                
                ${e.topPrizes&&e.topPrizes.length>0?`
                    <div class="top-prizes">
                        <strong>Top:</strong> ${e.topPrizes.slice(0,2).map(e=>`${e.prize}: ${e.count}`).join(" • ")}
                    </div>
                `:""}
                
                <div class="leads-actions">
                    <button onclick="prizeAdmin.exportLeadsExcel()" class="admin-button info">
                        \u{1F4CA} Excel
                    </button>
                    <button onclick="prizeAdmin.refreshLeads()" class="admin-button success">
                        \u{1F504} Actualizar
                    </button>
                    <button onclick="prizeAdmin.clearLeads()" class="admin-button danger">
                        \u{1F5D1}\u{FE0F} Borrar
                    </button>
                </div>
            </div>
        `},exportLeadsExcel:()=>{window.userLeads&&window.userLeads.exportLeadsExcel()},refreshLeads:async()=>{window.userLeads&&(console.log("\uD83D\uDD04 Actualizando leads desde servidor..."),await window.userLeads.loadLeads(),updateAdminUI(),console.log("✅ Leads actualizados"))},clearLeads:()=>{window.userLeads&&(window.userLeads.clearAllLeads(),setTimeout(()=>{updateAdminUI()},500))},updateBackdrop:()=>{let e=document.getElementById("adminPanel");if(!e)return;let t=document.querySelector(".admin-backdrop");t||((t=document.createElement("div")).className="admin-backdrop",document.body.appendChild(t)),t.removeEventListener("click",prizeAdmin.handleBackdropClick),e.classList.contains("hidden")?(t.classList.add("hidden"),prizeAdmin.enableWheelInteraction()):(t.classList.remove("hidden"),t.addEventListener("click",prizeAdmin.handleBackdropClick),e.addEventListener("click",e=>{e.stopPropagation()}),prizeAdmin.disableWheelInteraction())},handleBackdropClick:e=>{console.log("\uD83C\uDFAF Click detectado en backdrop - cerrando panel"),prizeAdmin.togglePanel()},disableWheelInteraction:()=>{let e=document.getElementById("wheelOfFortune"),t=document.getElementById("spin");e&&(e.style.pointerEvents="none",e.style.userSelect="none"),t&&(t.style.pointerEvents="none",t.style.opacity="0.5")},enableWheelInteraction:()=>{let e=document.getElementById("wheelOfFortune"),t=document.getElementById("spin");e&&(e.style.pointerEvents="auto",e.style.userSelect="auto"),t&&(t.style.pointerEvents="auto",t.style.opacity="1")},updateStock:(e,t)=>{let i;if(!window.prizeSystem)return;if("sigue_participando"===e)return void showAlert('ℹ️ "Sigue Participando" siempre tiene stock infinito',"info");let n=window.prizeSystem.inventory.prizes[e];if(n){if(-1===n.stock)return void showAlert("ℹ️ Este premio tiene stock infinito","info");i=Math.max(0,Math.min(n.stock+t,999)),window.prizeSystem.adjustStock(e,i)&&(updateAdminUI(),window.wheelOfFortune.updateSectors(),console.log(`\u{1F4E6} Stock de ${e} ${t>0?"aumentado":"reducido"} a ${i}`))}}},dataAnalysis={analyzePrizeDistribution:()=>{let e=window.prizeSystem.getStatistics(),t=e.totalSpins;for(let[i,n]of(console.log("\uD83D\uDCC8 Análisis de Distribución de Premios:"),Object.entries(e.prizesWon))){let e=t>0?(n/t*100).toFixed(2):0;console.log(`  ${i}: ${n} veces (${e}%)`)}},calculateEfficiency:()=>{let e=window.prizeSystem.getStatistics(),t=Object.values(window.prizeSystem.inventory.prizes).reduce((e,t)=>e+(t.initialStock>0?t.initialStock:0),0),i=(e.totalPrizesGiven/t*100).toFixed(2);return console.log(`\u{26A1} Eficiencia del sistema: ${i}% de premios otorgados`),i}};function ensureSigueParticipandoInfinite(){window.prizeSystem&&window.prizeSystem.inventory&&window.prizeSystem.inventory.prizes.sigue_participando&&-1!==window.prizeSystem.inventory.prizes.sigue_participando.stock&&(console.log('\uD83D\uDD27 Corrigiendo stock de "Sigue Participando" a infinito'),window.prizeSystem.adjustStock("sigue_participando",-1))}function initAdminSystem(){if(window.prizeSystem&&window.prizeSystem.inventory){ensureSigueParticipandoInfinite(),updateAdminUI();let e=document.getElementById("adminPanel");e&&(e.classList.add("hidden"),prizeAdmin.createShowButton()),prizeAdmin.enableWheelInteraction(),console.log("\uD83C\uDFAE Sistema de administración cargado"),console.log("\uD83D\uDCA1 Comandos disponibles:"),console.log("  - prizeAdmin.getFullStats() - Ver estadísticas completas"),console.log('  - prizeAdmin.adjustStock("mochilas", 5) - Ajustar stock'),console.log("  - prizeAdmin.simulateSpins(10) - Simular giros"),console.log("  - dataAnalysis.analyzePrizeDistribution() - Analizar distribución"),console.log("  - dataAnalysis.calculateEfficiency() - Ver eficiencia"),setInterval(ensureSigueParticipandoInfinite,3e4)}else setTimeout(initAdminSystem,500)}document.addEventListener("prizeWon",handlePrizeWon),window.prizeAdmin=prizeAdmin,window.dataAnalysis=dataAnalysis,initAdminSystem();
//# sourceMappingURL=wheel-of-fortune.f4bd1ee6.js.map
