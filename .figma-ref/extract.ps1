param([string]$JsonPath, [string]$OutPath)

$data = Get-Content -Raw -Encoding utf8 $JsonPath | ConvertFrom-Json

$lines = New-Object System.Collections.Generic.List[string]

function Walk($node, $depth) {
  $indent = '  ' * $depth
  $type = $node.type
  $name = $node.name
  $b = $node.absoluteBoundingBox
  $size = ''
  if ($b) { $size = " [$([math]::Round($b.width))x$([math]::Round($b.height))]" }

  if ($type -eq 'TEXT') {
    $chars = $node.characters
    $style = $node.style
    $fontInfo = ''
    if ($style) {
      $fontInfo = " font=$($style.fontFamily)/$($style.fontWeight)/$([math]::Round($style.fontSize))"
    }
    $lines.Add("$indent[TEXT] '$chars'$fontInfo") | Out-Null
  } else {
    $lines.Add("$indent<$type>$size $name") | Out-Null
  }
  if ($node.children) {
    foreach ($c in $node.children) {
      Walk $c ($depth + 1)
    }
  }
}

Walk $data 0

$lines | Out-File -Encoding utf8 $OutPath
"$($lines.Count) lines"