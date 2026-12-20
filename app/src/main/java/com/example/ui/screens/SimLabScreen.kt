package com.example.ui.screens

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import com.example.model.SimulatorType
import com.example.ui.simulators.CircuitSimulator
import com.example.ui.simulators.LogicGateSimulator
import com.example.ui.simulators.PidOscilloscopeSimulator
import com.example.ui.simulators.RobotArenaSimulator
import com.example.ui.simulators.RobotArmSimulator
import com.example.ui.simulators.WorkbenchSimulator

@Composable
fun SimLabScreen(
  selectedSimulator: SimulatorType,
  onSelectSimulator: (SimulatorType) -> Unit,
  modifier: Modifier = Modifier,
) {
  Column(modifier = modifier.fillMaxSize()) {
    Column(
      modifier = Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 12.dp),
      verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
      Text("ইন্টারেক্টিভ সিমুলেশন ল্যাব", style = MaterialTheme.typography.headlineMedium)
      Text(
        selectedSimulator.subtitleBn,
        style = MaterialTheme.typography.bodySmall,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
      )
      Row(
        modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
      ) {
        SimulatorType.entries.forEach { sim ->
          FilterChip(
            selected = selectedSimulator == sim,
            onClick = { onSelectSimulator(sim) },
            label = { Text(sim.shortBn) },
            modifier = Modifier.testTag("sim_tab_${sim.id}"),
          )
        }
      }
    }

    LazyColumn(
      modifier = Modifier.fillMaxSize(),
      contentPadding = PaddingValues(16.dp),
      verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
      item(key = selectedSimulator.id) {
        when (selectedSimulator) {
          SimulatorType.WORKBENCH -> WorkbenchSimulator()
          SimulatorType.CIRCUIT -> CircuitSimulator()
          SimulatorType.ARENA -> RobotArenaSimulator()
          SimulatorType.ROBOT_ARM -> RobotArmSimulator()
          SimulatorType.PID -> PidOscilloscopeSimulator()
          SimulatorType.LOGIC_GATE -> LogicGateSimulator()
        }
      }
    }
  }
}
